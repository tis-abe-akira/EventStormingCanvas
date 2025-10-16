import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";
import type { HistoryItem } from "../../services/projectStorage";
import { getNodeTypeColor } from "../../types/nodeTypes";

interface UseLocalStorageReturn {
  loadHistoryList: () => HistoryItem[];
  handleSaveToLocalStorage: (maxVersions?: number) => void;
  loadFromLocalStorage: () => boolean;
  loadSpecificVersionFromLocalStorage: (key: string) => boolean;
  handleRestoreVersion: (key: string) => void;
}

export function useLocalStorage(
  projectId: string,
  canvasId: string,
  canvasName: string,
  getCanvasDataAsJSON: () => { nodes: Node<NodeData>[]; edges: Edge[] },
  setHistoryList: React.Dispatch<React.SetStateAction<HistoryItem[]>>,
  setCanvasName: React.Dispatch<React.SetStateAction<string>>,
  setNodesWithSnapshot: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  handleCloseHistoryDialog: () => void
): UseLocalStorageReturn {
  
  // データ整合性チェック・修正関数
  const correctNodeData = useCallback((nodes: Node<NodeData>[]) => {
    return nodes.map((node) => {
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
  }, []);
  
  // 履歴リストを取得する関数（プロジェクト・キャンバス対応版）
  const loadHistoryList = useCallback(() => {
    try {
      if (!projectId || !canvasId) {
        console.error('プロジェクトIDまたはキャンバスIDが未設定です');
        return [];
      }
      
      const historyKey = `project_${projectId}_canvas_${canvasId}_history`;
      const historyJson = localStorage.getItem(historyKey);
      
      if (historyJson) {
        const history = JSON.parse(historyJson);
        setHistoryList(history);
        return history;
      }
      return [];
    } catch (error) {
      console.error('履歴リストの読み込みに失敗しました:', error);
      return [];
    }
  }, [projectId, canvasId, setHistoryList]);

  // LocalStorageに保存するハンドラ（プロジェクト・キャンバス対応版）
  const handleSaveToLocalStorage = useCallback((maxVersions = 30) => {
    try {
      if (!projectId || !canvasId) {
        console.error('プロジェクトIDまたはキャンバスIDが未設定です');
        return;
      }
      
      const now = new Date();
      const timestamp = now.getFullYear() +
        ('0' + (now.getMonth() + 1)).slice(-2) +
        ('0' + now.getDate()).slice(-2) +
        ('0' + now.getHours()).slice(-2) +
        ('0' + now.getMinutes()).slice(-2) +
        ('0' + now.getSeconds()).slice(-2);
      
      const versionKey = `project_${projectId}_canvas_${canvasId}_version_${timestamp}`;
      const latestKey = `project_${projectId}_canvas_${canvasId}_latest`;
      const historyKey = `project_${projectId}_canvas_${canvasId}_history`;
      
      const canvasData = {
        id: canvasId,
        name: canvasName || "無題のキャンバス",
        projectId: projectId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: getCanvasDataAsJSON(),
      };
      
      let historyList = [];
      const historyJson = localStorage.getItem(historyKey);
      if (historyJson) {
        historyList = JSON.parse(historyJson);
      }
      
      historyList.push({
        key: versionKey,
        timestamp: timestamp,
        date: now.toLocaleString(),
        description: `保存 - ${now.toLocaleString()}`
      });
      
      if (historyList.length > maxVersions) {
        const keysToRemove = historyList
          .slice(0, historyList.length - maxVersions)
          .map((item: { key: string }) => item.key);
        
        keysToRemove.forEach((key: string) => {
          localStorage.removeItem(key);
        });
        
        historyList = historyList.slice(-maxVersions);
      }
      
      localStorage.setItem(historyKey, JSON.stringify(historyList));
      localStorage.setItem(latestKey, JSON.stringify(canvasData));
      localStorage.setItem(versionKey, JSON.stringify(canvasData));
      
      setHistoryList(historyList);
      
      console.log(`キャンバスデータをLocalStorageに保存しました: ${latestKey}`);
    } catch (error) {
      console.error('LocalStorageへの保存に失敗しました:', error);
      alert('保存に失敗しました');
    }
  }, [projectId, canvasId, getCanvasDataAsJSON, canvasName, setHistoryList]);

  // 最新バージョンをLocalStorageから読み込む（データ整合性チェック付き）
  const loadFromLocalStorage = useCallback(() => {
    try {
      if (!projectId || !canvasId) {
        console.error('プロジェクトIDまたはキャンバスIDが未設定です');
        return false;
      }
      
      const latestKey = `project_${projectId}_canvas_${canvasId}_latest`;
      const canvasJson = localStorage.getItem(latestKey);
      
      if (!canvasJson) return false;
      
      try {
        const canvasData = JSON.parse(canvasJson);
        if (canvasData.name) {
          setCanvasName(canvasData.name);
        }
        
        if (canvasData.data && canvasData.data.nodes && canvasData.data.edges) {
          // データ整合性チェック・修正
          const correctedNodes = correctNodeData(canvasData.data.nodes);
          setNodesWithSnapshot(correctedNodes);
          setEdges(canvasData.data.edges);
          console.log(`LocalStorageから最新のキャンバスデータを読み込みました: ${latestKey}`);
          return true;
        }
      } catch (parseError) {
        console.error('キャンバスデータの解析に失敗しました:', parseError);
      }
      
      return false;
    } catch (error) {
      console.error('LocalStorageからの読み込みに失敗しました:', error);
      return false;
    }
  }, [projectId, canvasId, setNodesWithSnapshot, setEdges, setCanvasName, correctNodeData]);

  // 特定バージョンをLocalStorageから読み込む（データ整合性チェック付き）
  const loadSpecificVersionFromLocalStorage = useCallback((key: string) => {
    try {
      const savedData = localStorage.getItem(key);
      if (savedData) {
        const canvasData = JSON.parse(savedData);
        
        if (canvasData.name) {
          setCanvasName(canvasData.name);
        }
        
        if (canvasData.data && canvasData.data.nodes && canvasData.data.edges) {
          // データ整合性チェック・修正
          const correctedNodes = correctNodeData(canvasData.data.nodes);
          setNodesWithSnapshot(correctedNodes);
          setEdges(canvasData.data.edges);
          console.log(`LocalStorageからキャンバスデータを読み込みました: ${key}`);
          return true;
        } else if (canvasData.nodes && canvasData.edges) {
          // 古い形式のデータも整合性チェック・修正
          const correctedNodes = correctNodeData(canvasData.nodes);
          setNodesWithSnapshot(correctedNodes);
          setEdges(canvasData.edges);
          console.log(`LocalStorageから古い形式のキャンバスデータを読み込みました: ${key}`);
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('LocalStorageからの読み込みに失敗しました:', error);
      return false;
    }
  }, [setNodesWithSnapshot, setEdges, setCanvasName, correctNodeData]);

  // 特定バージョンを復元
  const handleRestoreVersion = useCallback((key: string) => {
    try {
      if (loadSpecificVersionFromLocalStorage(key)) {
        handleCloseHistoryDialog();
        console.log(`バージョン ${key} を復元しました`);
      } else {
        alert('選択したバージョンの復元に失敗しました');
      }
    } catch (error) {
      console.error('バージョン復元に失敗しました:', error);
      alert('バージョン復元に失敗しました');
    }
  }, [loadSpecificVersionFromLocalStorage, handleCloseHistoryDialog]);

  return {
    loadHistoryList,
    handleSaveToLocalStorage,
    loadFromLocalStorage,
    loadSpecificVersionFromLocalStorage,
    handleRestoreVersion,
  };
}
