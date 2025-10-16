import { useCallback, useRef } from "react";
import { addEdge, applyNodeChanges, applyEdgeChanges } from "reactflow";
import type { Node, Edge, OnNodesChange, OnEdgesChange, OnConnect, NodeMouseHandler, NodeDragHandler } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";
import { deleteNodesWithChildrenFix } from "../../utils/canvas/nodeUtils";

interface UseEventHandlersReturn {
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  onNodeContextMenu: NodeMouseHandler;
  onNodeDragStart: NodeDragHandler;
}

export function useEventHandlers(
  _setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>,
  setNodesWithAggregateAdjust: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void,
  setNodesWithSnapshot: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  saveSnapshot: () => void,
  setEditingNode: React.Dispatch<React.SetStateAction<NodeData | null>>,
  setEditingNodeId: React.Dispatch<React.SetStateAction<string | null>>,
  setIsPropertiesDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
): UseEventHandlersReturn {
  const isDragging = useRef<boolean>(false);

  // ドラッグ開始時にスナップショットを保存
  const onNodeDragStart: NodeDragHandler = useCallback(
    () => {
      if (!isDragging.current) {
        saveSnapshot();
        isDragging.current = true;
      }
    },
    [saveSnapshot]
  );

  // onNodesChangeで一元化関数を利用
  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      const removedNodeIds = changes
        .filter((c) => c.type === "remove")
        .map((c) => c.id);
      
      // 削除操作の場合はスナップショットを保存
      if (removedNodeIds.length > 0) {
        setNodesWithSnapshot((prevNodes) => {
          const afterDelete = deleteNodesWithChildrenFix(
            prevNodes,
            removedNodeIds
          );
          return applyNodeChanges(
            changes.filter((c) => c.type !== "remove"),
            afterDelete
          );
        });
      } else {
        // 位置変更や選択状態の変更はスナップショットを保存しない
        const hasPositionChange = changes.some((c) => c.type === "position");
        const hasOnlySelectionOrDimension = changes.every((c) => 
          c.type === "select" || c.type === "dimensions" || c.type === "position"
        );
        
        if (hasPositionChange || hasOnlySelectionOrDimension) {
          // 位置変更や選択状態の変更はスナップショットなし
          setNodesWithAggregateAdjust((nds) => applyNodeChanges(changes, nds));
          
          // ドラッグ終了時のフラグリセット
          if (hasPositionChange && changes.some((c) => c.type === "position" && !c.dragging)) {
            isDragging.current = false;
          }
        } else {
          // その他の変更はスナップショットあり
          setNodesWithSnapshot((nds) => applyNodeChanges(changes, nds));
        }
      }
    },
    [setNodesWithAggregateAdjust, setNodesWithSnapshot]
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect: OnConnect = useCallback(
    (params) => {
      saveSnapshot();
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges, saveSnapshot]
  );

  // Nodeの右クリックイベントでプロパティダイアログを開く
  const onNodeContextMenu: NodeMouseHandler = useCallback(
    (event, node) => {
      event.preventDefault();
      console.log("【Canvas】右クリック node:", node);
      setEditingNode(node.data);
      setEditingNodeId(node.id);
      setIsPropertiesDialogOpen(true);
    },
    [setEditingNode, setEditingNodeId, setIsPropertiesDialogOpen]
  );

  return {
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeContextMenu,
    onNodeDragStart,
  };
}
