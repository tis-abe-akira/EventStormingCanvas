import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import type { NodeData } from "../../components/EventStormingCanvas";
import { fetchNodes, fetchDomainEvents, fetchArtifacts, type CanvasData } from "../../services/api";
import { convertEventStormingToNodes, type EventStormingCanvas } from "../../services/domainEventConverter";

interface UseApiOperationsReturn {
  handleChatSubmit: (input: string) => Promise<void>;
  handleChatAISubmit: (input: string) => Promise<void>;
  handleGenerateArtifacts: () => Promise<void>;
  handleExportJSON: () => void;
}

export function useApiOperations(
  getCanvasDataAsJSON: () => { nodes: Node<NodeData>[]; edges: Edge[] },
  setNodesWithSnapshot: (
    updater: ((prev: Node<NodeData>[]) => Node<NodeData>[]) | Node<NodeData>[]
  ) => void,
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>,
  setIsChatLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setIsChatAILoading: React.Dispatch<React.SetStateAction<boolean>>,
  setIsGeneratingArtifacts: React.Dispatch<React.SetStateAction<boolean>>
): UseApiOperationsReturn {

  // JSONエクスポートハンドラ
  const handleExportJSON = useCallback(() => {
    const exportData = getCanvasDataAsJSON();
    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "event-storming-canvas.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [getCanvasDataAsJSON]);

  // チャットダイアログ（Mock）のサブミット処理
  const handleChatSubmit = useCallback(
    async (input: string) => {
      setIsChatLoading(true);
      try {
        const json = await fetchNodes(input);
        if (json.nodes && json.edges) {
          setNodesWithSnapshot(json.nodes);
          setEdges(json.edges);
        } else {
          alert("不正なJSON形式です。nodes/edgesが見つかりません。");
        }
      } catch {
        alert("バックエンドとの通信に失敗しました");
      } finally {
        setIsChatLoading(false);
      }
    },
    [setNodesWithSnapshot, setEdges, setIsChatLoading]
  );

  // チャットダイアログ（AI連携）のサブミット処理 - 新しいEventStormingCanvas形式に対応
  const handleChatAISubmit = useCallback(
    async (input: string) => {
      setIsChatAILoading(true);
      try {
        const json = await fetchDomainEvents(input);
        
        // 新しいEventStormingCanvas形式をチェック
        if (json.events && Array.isArray(json.events)) {
          console.log("新しいEventStormingCanvas形式を検出:", json);
          
          // EventStormingCanvas形式として処理
          const eventStormingCanvas: EventStormingCanvas = {
            events: json.events,
            commands: json.commands || [],
            policies: json.policies || [],
            actors: json.actors || []
          };
          
          const newNodes = convertEventStormingToNodes(eventStormingCanvas);
          setNodesWithSnapshot(newNodes);
          setEdges([]);
          
          console.log(`生成されたノード数: ${newNodes.length}`);
          console.log("- Events:", eventStormingCanvas.events.length);
          console.log("- Commands:", (eventStormingCanvas.commands || []).length);
          console.log("- Policies:", (eventStormingCanvas.policies || []).length);
          console.log("- Actors:", (eventStormingCanvas.actors || []).length);
          
        } else if (json.nodes && json.edges) {
          // 既存のnodes/edges形式（後方互換性）
          console.log("既存のnodes/edges形式を検出");
          setNodesWithSnapshot(json.nodes);
          setEdges(json.edges);
          
        } else if (json.error) {
          alert("AI連携APIエラー: " + json.error);
          
        } else {
          console.error("未知のレスポンス形式:", json);
          alert("不正なJSON形式です。events/nodes/edgesが見つかりません。");
        }
      } catch (error) {
        console.error("AI連携API通信エラー:", error);
        alert("AI連携APIとの通信に失敗しました");
      } finally {
        setIsChatAILoading(false);
      }
    },
    [setNodesWithSnapshot, setEdges, setIsChatAILoading]
  );

  // 成果物生成ハンドラ
  const handleGenerateArtifacts = useCallback(async () => {
    try {
      setIsGeneratingArtifacts(true);
      const canvasData = getCanvasDataAsJSON() as CanvasData;
      
      const artifacts = await fetchArtifacts(canvasData);
      
      if (artifacts.useCaseSpec) {
        const blob = new Blob([artifacts.useCaseSpec], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "usecase-specification.md";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
      if (artifacts.dataModel) {
        const blob = new Blob([artifacts.dataModel], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "data-model.md";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('成果物生成に失敗しました:', error);
      alert('成果物生成に失敗しました');
    } finally {
      setIsGeneratingArtifacts(false);
    }
  }, [getCanvasDataAsJSON, setIsGeneratingArtifacts]);

  return {
    handleChatSubmit,
    handleChatAISubmit,
    handleGenerateArtifacts,
    handleExportJSON,
  };
}
