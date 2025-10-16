import type { HistoryItem } from "../../services/projectStorage";

/**
 * プロジェクト・キャンバス固有のキーを生成する
 */
export function generateStorageKeys(projectId: string, canvasId: string) {
  const timestamp = new Date().getFullYear() +
    ('0' + (new Date().getMonth() + 1)).slice(-2) +
    ('0' + new Date().getDate()).slice(-2) +
    ('0' + new Date().getHours()).slice(-2) +
    ('0' + new Date().getMinutes()).slice(-2) +
    ('0' + new Date().getSeconds()).slice(-2);

  return {
    versionKey: `project_${projectId}_canvas_${canvasId}_version_${timestamp}`,
    latestKey: `project_${projectId}_canvas_${canvasId}_latest`,
    historyKey: `project_${projectId}_canvas_${canvasId}_history`,
    timestamp,
  };
}

/**
 * 履歴リストから古いバージョンを削除する
 */
export function cleanupOldVersions(
  historyList: HistoryItem[],
  maxVersions: number
): { cleanedHistoryList: HistoryItem[]; keysToRemove: string[] } {
  if (historyList.length <= maxVersions) {
    return { cleanedHistoryList: historyList, keysToRemove: [] };
  }

  const keysToRemove = historyList
    .slice(0, historyList.length - maxVersions)
    .map((item: HistoryItem) => item.key);

  const cleanedHistoryList = historyList.slice(-maxVersions);

  return { cleanedHistoryList, keysToRemove };
}

/**
 * LocalStorageから古いデータを削除する
 */
export function removeOldStorageData(keysToRemove: string[]): void {
  keysToRemove.forEach((key: string) => {
    localStorage.removeItem(key);
  });
}
