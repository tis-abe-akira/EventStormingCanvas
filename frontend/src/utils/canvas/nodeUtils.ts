import type { Node } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";

/**
 * 削除＋子ノード補正ロジックを一元化
 */
export function deleteNodesWithChildrenFix(
  prevNodes: Node<NodeData>[],
  removedNodeIds: string[]
): Node<NodeData>[] {
  // 削除対象ノードの型を特定
  const removedNodes = prevNodes.filter((n) => removedNodeIds.includes(n.id));
  const removedAggregateIds = removedNodes
    .filter((n) => n.type === "aggregate")
    .map((n) => n.id);
  
  let updatedNodes = prevNodes;
  
  if (removedAggregateIds.length > 0) {
    updatedNodes = updatedNodes.map((n) => {
      if (removedAggregateIds.includes(n.parentNode as string)) {
        const parentAgg = prevNodes.find((p) => p.id === n.parentNode);
        if (parentAgg) {
          return {
            ...n,
            parentNode: undefined,
            position: {
              x: (parentAgg.position.x ?? 0) + (n.position.x ?? 0),
              y: (parentAgg.position.y ?? 0) + (n.position.y ?? 0),
            },
          };
        }
      }
      return n;
    });
  }
  
  // 通常のノード削除も適用
  return updatedNodes.filter((n) => !removedNodeIds.includes(n.id));
}
