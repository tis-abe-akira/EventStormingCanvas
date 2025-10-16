import type { Node } from "reactflow";
import type { NodeData } from "../components/EventStormingCanvas";
import { getNodeTypeColor } from "../types/nodeTypes";

// EventStormingの各要素の基底インターフェース
interface EventStormingElement {
  id: string;
  name: string;
  description?: string;
  position: { x: number; y: number };
}

// Domain Event型
export interface DomainEvent extends EventStormingElement {
  type: "event";
  triggered_by_command_id?: string;
  triggers_policy_ids?: string[];
}

// Command型
export interface Command extends EventStormingElement {
  type: "command";
  triggered_by_policy_id: string;
  results_in_event_id: string;
}

// Policy型
export interface Policy extends EventStormingElement {
  type: "policy";
  triggered_by_event_id: string;
  triggers_command_id: string;
  business_rule: string;
}

// Actor型
export interface Actor extends EventStormingElement {
  type: "actor";
  is_primary: boolean;
  related_event_ids?: string[];
  special_role?: string;
}

// EventStormingCanvas型（バックエンドレスポンス）
export interface EventStormingCanvas {
  events: DomainEvent[];
  commands?: Command[];
  policies?: Policy[];
  actors?: Actor[];
}

// EventStormingの要素をReactFlowノードに変換する統合関数
export function convertEventStormingToNodes(
  canvas: EventStormingCanvas
): Node<NodeData>[] {
  const nodes: Node<NodeData>[] = [];
  const width = 200;
  const height = 100;

  // Events変換
  if (canvas.events) {
    canvas.events.forEach((event) => {
      const color = getNodeTypeColor("event");
      nodes.push({
        id: event.id,
        type: "event",
        position: { x: event.position.x, y: event.position.y },
        data: {
          id: event.id,
          text: event.name,
          color: color,
          x: event.position.x,
          y: event.position.y,
          width,
          height,
          size: { width, height },
          type: "event",
        },
      });
    });
  }

  // Commands変換
  if (canvas.commands) {
    canvas.commands.forEach((command) => {
      const color = getNodeTypeColor("command");
      nodes.push({
        id: command.id,
        type: "command",
        position: { x: command.position.x, y: command.position.y },
        data: {
          id: command.id,
          text: command.name,
          color: color,
          x: command.position.x,
          y: command.position.y,
          width,
          height,
          size: { width, height },
          type: "command",
        },
      });
    });
  }

  // Policies変換
  if (canvas.policies) {
    canvas.policies.forEach((policy) => {
      const color = getNodeTypeColor("policy");
      nodes.push({
        id: policy.id,
        type: "policy",
        position: { x: policy.position.x, y: policy.position.y },
        data: {
          id: policy.id,
          text: policy.name,
          color: color,
          x: policy.position.x,
          y: policy.position.y,
          width,
          height,
          size: { width, height },
          type: "policy",
        },
      });
    });
  }

  // Actors変換
  if (canvas.actors) {
    canvas.actors.forEach((actor) => {
      const color = getNodeTypeColor("actor");
      nodes.push({
        id: actor.id,
        type: "actor",
        position: { x: actor.position.x, y: actor.position.y },
        data: {
          id: actor.id,
          text: actor.name,
          color: color,
          x: actor.position.x,
          y: actor.position.y,
          width,
          height,
          size: { width, height },
          type: "actor",
        },
      });
    });
  }

  return nodes;
}

// 後方互換性のため、古いDomainEvent形式もサポート
export interface LegacyDomainEvent {
  id: string;
  type: string;
  name: string;
  position: { x: number; y: number };
}

// 古いDomainEvent形式をReactFlowノードに変換する関数（後方互換性）
export function convertDomainEventsToNodes(
  events: LegacyDomainEvent[]
): Node<NodeData>[] {
  const baseX = 100;
  const baseY = 100;
  const xGap = 250;
  const yGap = 100;
  const width = 200;
  const height = 100;
  const color = getNodeTypeColor("event"); // 適切な色を使用

  return events.map((event, idx) => {
    const x =
      event.position && typeof event.position.x === "number"
        ? event.position.x * xGap
        : baseX + idx * xGap;
    const y =
      event.position && typeof event.position.y === "number"
        ? event.position.y * yGap
        : baseY;
    return {
      id: event.id,
      type: "event",
      position: { x, y },
      data: {
        id: event.id,
        text: event.name,
        color: color,
        x,
        y,
        width,
        height,
        size: { width, height },
        type: event.type || "event",
      },
    };
  });
}
