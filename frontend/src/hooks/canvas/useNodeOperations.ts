import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";
import { getNodeTypeColor, getNodeTypeName } from "../../types/nodeTypes";
import { deleteNodesWithChildrenFix } from "../../utils/canvas/nodeUtils";

interface UseNodeOperationsReturn {
  handleNodeTextChange: (id: string, text: string) => void;
  handleSaveNodeProperties: (updatedNode: NodeData) => void;
  handleDeleteNode: (nodeId: string) => void;
  onAddNode: (nodeType: string) => void;
  onAddEventNode: () => void;
  onGroupNodesToAggregate: () => void;
  handleImportJSON: (file: File) => void;
}

export function useNodeOperations(
  nodes: Node<NodeData>[],
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>,
  setNodesWithSnapshot: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  handleClosePropertiesDialog: () => void,
  handleSaveToLocalStorage: (maxVersions?: number) => void
): UseNodeOperationsReturn {

  // Nodeのテキスト変更を処理する関数
  const handleNodeTextChange = useCallback(
    (id: string, text: string) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === id) {
            return { ...node, data: { ...node.data, text } };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  // プロパティダイアログの保存ハンドラ（ノード種類変更対応）
  const handleSaveNodeProperties = useCallback(
    (updatedNode: NodeData) => {
      setNodesWithSnapshot((nds) =>
        nds.map((node) => {
          if (node.id === updatedNode.id) {
            // ノード種類が変更された場合、typeプロパティも更新
            const newType = updatedNode.type || node.type || 'event';
            // 色と種類の整合性を確保
            const finalColor = getNodeTypeColor(newType);
            
            return { 
              ...node, 
              type: newType, // ReactFlowのノードタイプを更新
              data: { 
                ...updatedNode, 
                type: newType, // dataにもtypeを保存
                color: finalColor // 整合性を保った色を設定
              } 
            };
          }
          return node;
        })
      );
      handleClosePropertiesDialog();
      // 変更後に自動保存
      setTimeout(() => handleSaveToLocalStorage(), 100);
    },
    [setNodesWithSnapshot, handleClosePropertiesDialog, handleSaveToLocalStorage]
  );

  // プロパティダイアログの削除ハンドラ
  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodesWithSnapshot((prevNodes) => deleteNodesWithChildrenFix(prevNodes, [nodeId]));
      handleClosePropertiesDialog();
    },
    [setNodesWithSnapshot, handleClosePropertiesDialog]
  );

  // 汎用的なNode追加関数
  const onAddNode = useCallback((nodeType: string) => {
    const newNodeId = `${nodeType}-${Date.now()}`;
    const newNodePosition = {
      x: Math.random() * 500,
      y: Math.random() * 300,
    };
    const newNodeSize = { width: 200, height: 100 };

    const nodeColor = getNodeTypeColor(nodeType);
    const nodeTypeName = getNodeTypeName(nodeType);

    const newNode = {
      id: newNodeId,
      type: nodeType,
      position: newNodePosition,
      data: {
        id: newNodeId,
        text: `新しい${nodeTypeName}`,
        size: newNodeSize,
        color: nodeColor,
        x: newNodePosition.x,
        y: newNodePosition.y,
        width: newNodeSize.width,
        height: newNodeSize.height,
        type: nodeType,
      },
    };
    
    setNodesWithSnapshot((nds) => [...nds, newNode]);
    setTimeout(() => handleSaveToLocalStorage(), 100);
  }, [setNodesWithSnapshot, handleSaveToLocalStorage]);

  // 後方互換性のためのイベントNode追加関数
  const onAddEventNode = useCallback(() => {
    onAddNode('event');
  }, [onAddNode]);

  // Aggregateノード追加関数
  const onGroupNodesToAggregate = useCallback(() => {
    const selectedNodeIds = nodes.filter((n) => n.selected).map((n) => n.id);
    if (selectedNodeIds.length < 2) {
      alert("2つ以上のノードを選択してください");
      return;
    }
    
    const aggregateId = `aggregate-${Date.now()}`;
    const positions = nodes
      .filter((n) => selectedNodeIds.includes(n.id))
      .map((n) => n.position);
    const avgX = positions.reduce((acc, p) => acc + p.x, 0) / positions.length;
    const avgY = positions.reduce((acc, p) => acc + p.y, 0) / positions.length;
    
    const aggregateNode = {
      id: aggregateId,
      type: "aggregate",
      position: { x: avgX - 40, y: avgY - 40 },
      data: {
        id: aggregateId,
        text: "新しいAggregate",
        color: getNodeTypeColor("aggregate"), // 整合性を保った色を使用
        x: avgX - 40,
        y: avgY - 40,
        width: 300,
        height: 200,
        type: "aggregate",
      },
      style: { zIndex: 0 },
    };
    
    setNodesWithSnapshot((nds) => [
      ...nds.map((n) =>
        selectedNodeIds.includes(n.id)
          ? {
              ...n,
              parentNode: aggregateId,
              position: {
                x: n.position.x - (avgX - 40),
                y: n.position.y - (avgY - 40),
              },
            }
          : n
      ),
      aggregateNode,
    ]);
  }, [nodes, setNodesWithSnapshot]);

  // JSONインポートハンドラ（データ整合性チェック付き）
  const handleImportJSON = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const result = e.target?.result;
          if (typeof result === "string") {
            const json = JSON.parse(result);
            if (json.nodes && json.edges) {
              // インポート時にデータ整合性をチェック・修正
              const correctedNodes = json.nodes.map((node: Node<NodeData>) => {
                const nodeType = node.data?.type || node.type || 'event';
                const correctColor = getNodeTypeColor(nodeType);
                
                return {
                  ...node,
                  type: nodeType,
                  data: {
                    ...node.data,
                    type: nodeType,
                    color: correctColor
                  }
                };
              });
              
              setNodesWithSnapshot(correctedNodes);
              setEdges(json.edges);
            } else {
              alert("不正なJSON形式です。nodes/edgesが見つかりません。");
            }
          }
        } catch {
          alert("JSONの読み込みに失敗しました");
        }
      };
      reader.readAsText(file);
    },
    [setNodesWithSnapshot, setEdges]
  );

  return {
    handleNodeTextChange,
    handleSaveNodeProperties,
    handleDeleteNode,
    onAddNode,
    onAddEventNode,
    onGroupNodesToAggregate,
    handleImportJSON,
  };
}
