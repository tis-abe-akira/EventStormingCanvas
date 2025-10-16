// API呼び出しをまとめるサービス

/**
 * モックAPIからノードデータを取得する
 */
export async function fetchNodes(prompt: string) {
  const res = await fetch("http://127.0.0.1:8000/api/generate-nodes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) throw new Error("APIリクエスト失敗");
  return await res.json();
}

/**
 * AIを使用してドメインイベントを生成する
 */
export async function fetchDomainEvents(prompt: string) {
  const res = await fetch("http://127.0.0.1:8000/api/generate-nodes-ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) throw new Error("APIリクエスト失敗");
  return await res.json();
}

// キャンバスデータの型定義
export interface CanvasData {
  nodes: Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    data: {
      id: string;
      text: string;
      color: string;
      x: number;
      y: number;
      width: number;
      height: number;
      [key: string]: unknown;
    };
    [key: string]: unknown;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    [key: string]: unknown;
  }>;
}

// 成果物レスポンスの型定義
export interface ArtifactsResponse {
  useCaseSpec: string;
  dataModel: string;
}

/**
 * キャンバスデータからユースケース仕様書とデータモデルを生成する
 */
export async function fetchArtifacts(canvasData: CanvasData): Promise<ArtifactsResponse> {
  const res = await fetch("http://127.0.0.1:8000/api/generate-artifacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ canvasData }),
  });
  if (!res.ok) throw new Error("APIリクエスト失敗");
  return await res.json();
}
