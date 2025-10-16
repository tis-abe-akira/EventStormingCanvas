import type { Node } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";

/**
 * Aggregateノードのサイズ・位置を自動調整する関数
 */
export function adjustAggregateNodes(nodes: Node<NodeData>[]): Node<NodeData>[] {
  const aggregates = nodes.filter((n) => n.type === "aggregate");
  let updatedNodes = [...nodes];

  // すべてのノードのz-indexを設定
  updatedNodes = updatedNodes.map((n) => ({
    ...n,
    style: {
      ...n.style,
      zIndex: n.type === "aggregate" ? -1 : 1,
    },
  }));

  aggregates.forEach((agg) => {
    const children = nodes.filter((n) => n.parentNode === agg.id);
    if (children.length === 0) return;
    
    const absPositions = children.map((n) => {
      return {
        x: (agg.position.x ?? 0) + (n.position.x ?? 0),
        y: (agg.position.y ?? 0) + (n.position.y ?? 0),
        width: n.data.width,
        height: n.data.height,
      };
    });
    
    const minX = Math.min(...absPositions.map((p) => p.x));
    const minY = Math.min(...absPositions.map((p) => p.y));
    const maxX = Math.max(...absPositions.map((p) => p.x + p.width));
    const maxY = Math.max(...absPositions.map((p) => p.y + p.height));
    const horizontalMargin = 24; // 左右のマージンを24pxに
    const topMargin = 48; // 上部マージンを48pxに
    const bottomMargin = 8; // 下部マージンを8pxに縮小

    const newX = minX - horizontalMargin;
    const newY = minY - topMargin;
    const newWidth = maxX - minX + horizontalMargin * 2;
    const newHeight = maxY - minY + topMargin + bottomMargin; // 非対称マージンを反映
    
    updatedNodes = updatedNodes.map((n) =>
      n.id === agg.id
        ? {
            ...n,
            position: { x: newX, y: newY },
            data: {
              ...n.data,
              x: newX,
              y: newY,
              width: newWidth,
              height: newHeight,
            },
          }
        : n
    );
    
    updatedNodes = updatedNodes.map((n) =>
      n.parentNode === agg.id
        ? {
            ...n,
            position: {
              x:
                absPositions.find(
                  (p) => p.x === (agg.position.x ?? 0) + (n.position.x ?? 0)
                )!.x - newX,
              y:
                absPositions.find(
                  (p) => p.y === (agg.position.y ?? 0) + (n.position.y ?? 0)
                )!.y - newY,
            },
          }
        : n
    );
  });
  
  return updatedNodes;
}
