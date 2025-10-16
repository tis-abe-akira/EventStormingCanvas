// プロジェクトとキャンバスのデータ管理サービス

/**
 * プロジェクトデータの型定義
 */
export interface ProjectData {
  id: string; // "project-abc123"
  name: string; // "ECサイト改善プロジェクト"
  description: string;
  createdAt: string;
  updatedAt: string;
  canvases: string[]; // キャンバスIDの配列
}

/**
 * キャンバスデータの型定義
 */
export interface CanvasData {
  id: string; // "canvas-xyz789"
  name: string; // "ユーザー登録フロー"
  projectId: string; // 親プロジェクトのID
  createdAt: string;
  updatedAt: string;
  data: {
    nodes: Node[];
    edges: Edge[];
  };
}

/**
 * ノードの型定義
 */
export interface Node {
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
}

/**
 * エッジの型定義
 */
export interface Edge {
  id: string;
  source: string;
  target: string;
  [key: string]: unknown;
}

// ルートキー（プロジェクト一覧を保存するキー）
const ROOT_KEY = "eventStormingRoot";

/**
 * LocalStorageのキー生成関数
 */
export const generateKeys = {
  // プロジェクト一覧のキー
  root: () => ROOT_KEY,

  // キャンバスデータのキー
  canvas: (projectId: string, canvasId: string) =>
    `project_${projectId}_canvas_${canvasId}_latest`,

  // キャンバス履歴のキー
  canvasHistory: (projectId: string, canvasId: string) =>
    `project_${projectId}_canvas_${canvasId}_history`,

  // キャンバスバージョンのキー
  canvasVersion: (projectId: string, canvasId: string, timestamp: string) =>
    `project_${projectId}_canvas_${canvasId}_version_${timestamp}`,
};

/**
 * 新しいプロジェクトを作成する
 */
export function createProject(
  name: string,
  description: string = ""
): ProjectData {
  const id = `project-${Date.now()}`;
  const timestamp = new Date().toISOString();

  const project: ProjectData = {
    id,
    name,
    description,
    createdAt: timestamp,
    updatedAt: timestamp,
    canvases: [],
  };

  // プロジェクト一覧を取得して更新
  const projects = getAllProjects();
  projects.push(project);

  // LocalStorageに保存
  localStorage.setItem(generateKeys.root(), JSON.stringify(projects));

  return project;
}

/**
 * すべてのプロジェクトを取得する
 */
export function getAllProjects(): ProjectData[] {
  const projectsJson = localStorage.getItem(generateKeys.root());
  if (!projectsJson) return [];

  try {
    const parsed = JSON.parse(projectsJson);
    // 配列でない場合は空の配列を返す
    if (!Array.isArray(parsed)) {
      console.error("プロジェクト一覧が配列ではありません:", parsed);
      return [];
    }
    return parsed as ProjectData[];
  } catch (error) {
    console.error("プロジェクト一覧の読み込みに失敗しました:", error);
    return [];
  }
}

/**
 * プロジェクトを更新する
 */
export function updateProject(project: ProjectData): boolean {
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.id === project.id);

  if (index === -1) return false;

  // 更新日時を更新
  project.updatedAt = new Date().toISOString();

  // プロジェクトを更新
  projects[index] = project;

  // LocalStorageに保存
  localStorage.setItem(generateKeys.root(), JSON.stringify(projects));

  return true;
}

/**
 * プロジェクトを削除する
 */
export function deleteProject(projectId: string): boolean {
  const projects = getAllProjects();
  const index = projects.findIndex((p) => p.id === projectId);

  if (index === -1) return false;

  // プロジェクトに関連するキャンバスを取得
  const project = projects[index];

  // プロジェクトに関連するすべてのキャンバスを削除
  project.canvases.forEach((canvasId) => {
    deleteCanvas(projectId, canvasId);
  });

  // プロジェクト一覧から削除
  projects.splice(index, 1);

  // LocalStorageに保存
  localStorage.setItem(generateKeys.root(), JSON.stringify(projects));

  return true;
}

/**
 * プロジェクトを取得する
 */
export function getProject(projectId: string): ProjectData | null {
  const projects = getAllProjects();
  const project = projects.find((p) => p.id === projectId);

  return project || null;
}

/**
 * 新しいキャンバスを作成する
 */
export function createCanvas(
  projectId: string,
  name: string
): CanvasData | null {
  // プロジェクトを取得
  const project = getProject(projectId);
  if (!project) return null;

  const id = `canvas-${Date.now()}`;
  const timestamp = new Date().toISOString();

  const canvas: CanvasData = {
    id,
    name,
    projectId,
    createdAt: timestamp,
    updatedAt: timestamp,
    data: {
      nodes: [],
      edges: [],
    },
  };

  // キャンバスをLocalStorageに保存
  localStorage.setItem(
    generateKeys.canvas(projectId, id),
    JSON.stringify(canvas)
  );

  // プロジェクトのcanvases配列を更新
  project.canvases.push(id);
  project.updatedAt = timestamp;

  // プロジェクトを更新
  updateProject(project);

  return canvas;
}

/**
 * キャンバスを取得する
 */
export function getCanvas(
  projectId: string,
  canvasId: string
): CanvasData | null {
  const canvasJson = localStorage.getItem(
    generateKeys.canvas(projectId, canvasId)
  );
  if (!canvasJson) return null;

  try {
    return JSON.parse(canvasJson) as CanvasData;
  } catch (error) {
    console.error("キャンバスの読み込みに失敗しました:", error);
    return null;
  }
}

/**
 * プロジェクトのすべてのキャンバスを取得する
 */
export function getProjectCanvases(projectId: string): CanvasData[] {
  const project = getProject(projectId);
  if (!project) return [];

  return project.canvases
    .map((canvasId) => getCanvas(projectId, canvasId))
    .filter((canvas): canvas is CanvasData => canvas !== null);
}

/**
 * キャンバスを更新する
 */
export function updateCanvas(canvas: CanvasData): boolean {
  // 更新日時を更新
  canvas.updatedAt = new Date().toISOString();

  try {
    // キャンバスをLocalStorageに保存
    localStorage.setItem(
      generateKeys.canvas(canvas.projectId, canvas.id),
      JSON.stringify(canvas)
    );

    // プロジェクトの更新日時も更新
    const project = getProject(canvas.projectId);
    if (project) {
      project.updatedAt = canvas.updatedAt;
      updateProject(project);
    }

    return true;
  } catch (error) {
    console.error("キャンバスの更新に失敗しました:", error);
    return false;
  }
}

/**
 * キャンバスを削除する
 */
export function deleteCanvas(projectId: string, canvasId: string): boolean {
  // プロジェクトを取得
  const project = getProject(projectId);
  if (!project) return false;

  // キャンバスの存在確認
  const canvas = getCanvas(projectId, canvasId);
  if (!canvas) return false;

  // キャンバスに関連するLocalStorageのキーを削除
  localStorage.removeItem(generateKeys.canvas(projectId, canvasId));

  // キャンバス履歴も削除
  const historyKey = generateKeys.canvasHistory(projectId, canvasId);
  localStorage.removeItem(historyKey);

  // キャンバスバージョンも削除（履歴があれば）
  try {
    const historyJson = localStorage.getItem(historyKey);
    if (historyJson) {
      const history = JSON.parse(historyJson) as { key: string }[];
      history.forEach((item) => {
        localStorage.removeItem(item.key);
      });
    }
  } catch (error) {
    console.error("キャンバス履歴の削除に失敗しました:", error);
  }

  // プロジェクトのcanvases配列から削除
  const index = project.canvases.indexOf(canvasId);
  if (index !== -1) {
    project.canvases.splice(index, 1);
    project.updatedAt = new Date().toISOString();
    updateProject(project);
  }

  return true;
}

/**
 * キャンバスの履歴を保存する
 */
export function saveCanvasHistory(
  canvas: CanvasData,
  maxVersions: number = 30
): boolean {
  try {
    const projectId = canvas.projectId;
    const canvasId = canvas.id;

    // 新しいバージョンのタイムスタンプとキー名を生成
    const now = new Date();
    const timestamp =
      now.getFullYear() +
      ("0" + (now.getMonth() + 1)).slice(-2) +
      ("0" + now.getDate()).slice(-2) +
      ("0" + now.getHours()).slice(-2) +
      ("0" + now.getMinutes()).slice(-2) +
      ("0" + now.getSeconds()).slice(-2);

    const versionKey = generateKeys.canvasVersion(
      projectId,
      canvasId,
      timestamp
    );

    // 既存の履歴リストを取得（なければ空の配列）
    let historyList = [];
    const historyKey = generateKeys.canvasHistory(projectId, canvasId);
    const historyJson = localStorage.getItem(historyKey);

    if (historyJson) {
      historyList = JSON.parse(historyJson);
    }

    // 新しいバージョンを履歴リストに追加
    historyList.push({
      key: versionKey,
      timestamp: timestamp,
      date: now.toLocaleString(),
      description: `保存 - ${now.toLocaleString()}`,
    });

    // 最大バージョン数を超えた場合、古いものから削除
    if (historyList.length > maxVersions) {
      // 削除すべき古いキーを取得
      const keysToRemove = historyList
        .slice(0, historyList.length - maxVersions)
        .map((item: { key: string }) => item.key);

      // LocalStorageから古いデータを削除
      keysToRemove.forEach((key: string) => {
        localStorage.removeItem(key);
      });

      // 履歴リストも更新
      historyList = historyList.slice(-maxVersions);
    }

    // 更新した履歴リストを保存
    localStorage.setItem(historyKey, JSON.stringify(historyList));

    // 実際のバージョンデータを保存
    localStorage.setItem(versionKey, JSON.stringify(canvas));

    return true;
  } catch (error) {
    console.error("キャンバス履歴の保存に失敗しました:", error);
    return false;
  }
}

/**
 * 履歴アイテムの型定義
 */
export interface HistoryItem {
  key: string;
  timestamp: string;
  date: string;
  description: string;
}

/**
 * キャンバスの履歴リストを取得する
 */
export function getCanvasHistory(projectId: string, canvasId: string): HistoryItem[] {
  try {
    const historyKey = generateKeys.canvasHistory(projectId, canvasId);
    const historyJson = localStorage.getItem(historyKey);

    if (historyJson) {
      return JSON.parse(historyJson);
    }

    return [];
  } catch (error) {
    console.error("キャンバス履歴の読み込みに失敗しました:", error);
    return [];
  }
}

/**
 * 特定バージョンのキャンバスを取得する
 */
export function getCanvasVersion(versionKey: string): CanvasData | null {
  try {
    const versionJson = localStorage.getItem(versionKey);

    if (versionJson) {
      return JSON.parse(versionJson) as CanvasData;
    }

    return null;
  } catch (error) {
    console.error("キャンバスバージョンの読み込みに失敗しました:", error);
    return null;
  }
}

/**
 * キャンバスを特定バージョンに復元する
 */
export function restoreCanvasVersion(versionKey: string): boolean {
  try {
    const canvas = getCanvasVersion(versionKey);
    if (!canvas) return false;

    // 現在のキャンバスを更新
    return updateCanvas(canvas);
  } catch (error) {
    console.error("キャンバスバージョンの復元に失敗しました:", error);
    return false;
  }
}
