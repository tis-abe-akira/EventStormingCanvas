import { useState, useCallback, useRef } from "react";
import type { Node, Edge } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";
import type { HistoryItem } from "../../services/projectStorage";
import { adjustAggregateNodes } from "../../utils/canvas/aggregateUtils";

interface CanvasSnapshot {
  nodes: Node<NodeData>[];
  edges: Edge[];
}

interface UseCanvasStateReturn {
  // State
  nodes: Node<NodeData>[];
  edges: Edge[];
  canvasName: string;
  historyList: HistoryItem[];
  
  // Setters
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  setCanvasName: React.Dispatch<React.SetStateAction<string>>;
  setHistoryList: React.Dispatch<React.SetStateAction<HistoryItem[]>>;
  
  // Helper functions
  setNodesWithAggregateAdjust: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void;
  setNodesWithSnapshot: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void;
  getCanvasDataAsJSON: () => { nodes: Node<NodeData>[]; edges: Edge[] };
  
  // Undo/Redo functions
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  saveSnapshot: () => void;
}

export function useCanvasState(
  initialNodes: Node<NodeData>[],
  initialEdges: Edge[]
): UseCanvasStateReturn {
  // State Hooks
  const [nodes, setNodes] = useState<Node<NodeData>[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [canvasName, setCanvasName] = useState<string>("");
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);

  // Undo/Redo state management
  const undoStack = useRef<CanvasSnapshot[]>([]);
  const redoStack = useRef<CanvasSnapshot[]>([]);
  const maxHistorySize = 50; // 最大履歴数

  // スナップショット保存
  const saveSnapshot = useCallback(() => {
    const snapshot: CanvasSnapshot = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges))
    };
    
    undoStack.current.push(snapshot);
    
    // 履歴サイズ制限
    if (undoStack.current.length > maxHistorySize) {
      undoStack.current.shift();
    }
    
    // Redo stack をクリア
    redoStack.current = [];
  }, [nodes, edges]);

  // Undo 機能
  const undo = useCallback(() => {
    if (undoStack.current.length === 0) return;
    
    // 現在の状態をredo stackに保存
    const currentSnapshot: CanvasSnapshot = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges))
    };
    redoStack.current.push(currentSnapshot);
    
    // 前の状態を復元
    const previousSnapshot = undoStack.current.pop()!;
    setNodes(previousSnapshot.nodes);
    setEdges(previousSnapshot.edges);
  }, [nodes, edges]);

  // Redo 機能
  const redo = useCallback(() => {
    if (redoStack.current.length === 0) return;
    
    // 現在の状態をundo stackに保存
    const currentSnapshot: CanvasSnapshot = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges))
    };
    undoStack.current.push(currentSnapshot);
    
    // 次の状態を復元
    const nextSnapshot = redoStack.current.pop()!;
    setNodes(nextSnapshot.nodes);
    setEdges(nextSnapshot.edges);
  }, [nodes, edges]);

  // スナップショット付きノード更新（明示的な操作用）
  const setNodesWithSnapshot = useCallback(
    (
      updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
    ) => {
      // 変更前のスナップショットを保存
      saveSnapshot();
      
      setNodes((prev) =>
        adjustAggregateNodes(
          typeof updater === "function" ? updater(prev) : updater
        )
      );
    },
    [saveSnapshot]
  );

  // ノード更新時やグルーピング時に自動調整を適用（スナップショットなし）
  const setNodesWithAggregateAdjust = useCallback(
    (
      updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
    ) => {
      setNodes((prev) =>
        adjustAggregateNodes(
          typeof updater === "function" ? updater(prev) : updater
        )
      );
    },
    []
  );

  // キャンバスデータをJSON形式で取得
  const getCanvasDataAsJSON = useCallback(() => {
    return {
      nodes,
      edges,
    };
  }, [nodes, edges]);

  return {
    // State
    nodes,
    edges,
    canvasName,
    historyList,
    
    // Setters
    setNodes,
    setEdges,
    setCanvasName,
    setHistoryList,
    
    // Helper functions
    setNodesWithAggregateAdjust,
    setNodesWithSnapshot,
    getCanvasDataAsJSON,
    
    // Undo/Redo functions
    undo,
    redo,
    canUndo: undoStack.current.length > 0,
    canRedo: redoStack.current.length > 0,
    saveSnapshot,
  };
}
