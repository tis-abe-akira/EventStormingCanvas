import { useCallback, useRef } from 'react';
import type { Node, Edge } from 'reactflow';

export interface NodeData {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type?: string;
  size?: { width: number; height: number };
}

interface ClipboardData {
  nodes: Node<NodeData>[];
  edges: Edge[];
  timestamp: number;
}

interface UseClipboardOperationsProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  setNodesWithSnapshot: (nodes: Node<NodeData>[] | ((nodes: Node<NodeData>[]) => Node<NodeData>[])) => void;
  setEdges: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void;
}

interface UseClipboardOperationsReturn {
  copySelectedNodes: () => void;
  pasteNodes: () => void;
  clipboardData: ClipboardData | null;
  canPaste: boolean;
}

export const useClipboardOperations = ({ 
  nodes, 
  edges, 
  setNodesWithSnapshot, 
  setEdges 
}: UseClipboardOperationsProps): UseClipboardOperationsReturn => {
  const clipboardRef = useRef<ClipboardData | null>(null);

  // 選択されたノードをコピーする
  const copySelectedNodes = useCallback(() => {
    const selectedNodes = nodes.filter(node => node.selected);
    
    if (selectedNodes.length === 0) {
      console.log('No nodes selected for copy');
      return;
    }

    // 選択されたノード間のエッジを取得
    const selectedNodeIds = new Set(selectedNodes.map(node => node.id));
    const selectedEdges = edges.filter(edge => 
      selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
    );

    const clipboardData: ClipboardData = {
      nodes: selectedNodes,
      edges: selectedEdges,
      timestamp: Date.now()
    };

    clipboardRef.current = clipboardData;

    // ブラウザのクリップボードにも保存（フォールバック）
    try {
      const clipboardText = JSON.stringify(clipboardData);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(clipboardText);
      }
    } catch (error) {
      console.warn('Failed to write to clipboard:', error);
    }

    console.log(`Copied ${selectedNodes.length} nodes and ${selectedEdges.length} edges`);
  }, [nodes, edges]);

  // ノードをペーストする
  const pasteNodes = useCallback(() => {
    if (!clipboardRef.current) {
      console.log('No clipboard data available');
      return;
    }

    const { nodes: clipboardNodes, edges: clipboardEdges } = clipboardRef.current;
    
    if (clipboardNodes.length === 0) {
      return;
    }

    // 新しいIDを生成し、IDマッピングを作成
    const idMapping = new Map<string, string>();
    const newNodes: Node<NodeData>[] = [];

    clipboardNodes.forEach((node, index) => {
      const newId = `${node.data.type || 'node'}-${Date.now()}-copy-${index}`;
      idMapping.set(node.id, newId);

      const newNode: Node<NodeData> = {
        ...node,
        id: newId,
        selected: false, // 新しいノードは選択解除
        position: {
          x: node.position.x + 20, // 20px右にオフセット
          y: node.position.y + 20  // 20px下にオフセット
        },
        data: {
          ...node.data,
          id: newId,
          x: node.data.x + 20,
          y: node.data.y + 20
        }
      };

      newNodes.push(newNode);
    });

    // エッジのIDを更新
    const newEdges: Edge[] = clipboardEdges.map((edge, index) => ({
      ...edge,
      id: `edge-${Date.now()}-copy-${index}`,
      source: idMapping.get(edge.source) || edge.source,
      target: idMapping.get(edge.target) || edge.target
    }));

    // 既存のノードの選択を解除
    setNodesWithSnapshot(currentNodes => [
      ...currentNodes.map(node => ({ ...node, selected: false })),
      ...newNodes
    ]);

    // エッジを追加
    setEdges(currentEdges => [...currentEdges, ...newEdges]);

    console.log(`Pasted ${newNodes.length} nodes and ${newEdges.length} edges`);
  }, [setNodesWithSnapshot, setEdges]);

  const canPaste = clipboardRef.current !== null && clipboardRef.current.nodes.length > 0;

  return {
    copySelectedNodes,
    pasteNodes,
    clipboardData: clipboardRef.current,
    canPaste
  };
};