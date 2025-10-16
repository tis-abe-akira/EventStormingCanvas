import type { Node, Edge } from "reactflow";
import type { NodeData } from "../components/EventStormingCanvas";

// 初期状態のNodeを定義
export const initialNodes: Node<NodeData>[] = [
  {
    id: "event-1",
    type: "event",
    position: { x: 100, y: 100 },
    data: {
      id: "event-1",
      text: "ユーザーが登録された",
      size: { width: 200, height: 100 },
      color: "#ffcc99",
      x: 100,
      y: 100,
      width: 200,
      height: 100,
    },
  },
  {
    id: "event-2",
    type: "event",
    position: { x: 400, y: 100 },
    data: {
      id: "event-2",
      text: "プロフィールが更新された",
      size: { width: 200, height: 100 },
      color: "#ffff99",
      x: 400,
      y: 100,
      width: 200,
      height: 100,
    },
  },
  {
    id: "event-3",
    type: "event",
    position: { x: 700, y: 100 },
    data: {
      id: "event-3",
      text: "メールアドレスが認証された",
      size: { width: 200, height: 100 },
      color: "#99ccff",
      x: 700,
      y: 100,
      width: 200,
      height: 100,
    },
  },
];

// 初期状態のEdgeはなし
export const initialEdges: Edge[] = [];
