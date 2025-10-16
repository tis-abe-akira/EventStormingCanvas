import React, { useMemo, useEffect } from "react";
import ReactFlow, {
  Controls,
  MiniMap,
  Background,
} from "reactflow";
import type { NodeProps } from "reactflow";

import "reactflow/dist/style.css";

import PropertiesDialog from "./PropertiesDialog";
import BaseNode from "./node/BaseNode";
import AggregateNode from "./node/AggregateNode";
import CanvasToolbar from "./CanvasToolbar";
import ChatDialog from "./ChatDialog";
import HistoryDialog from "./HistoryDialog";

// Custom Hooks
import {
  useCanvasState,
  useDialogState,
  useLocalStorage,
  useNodeOperations,
  useApiOperations,
  useEventHandlers,
  useClipboardOperations,
} from "../hooks";

// Constants
import { initialNodes, initialEdges } from "../constants";

// NodeData 型の定義
export interface NodeData {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type?: string;
  size?: { width: number; height: number };
}

interface EventStormingCanvasProps {
  projectId: string;
  canvasId: string;
}

const EventStormingCanvas: React.FC<EventStormingCanvasProps> = ({
  projectId,
  canvasId,
}) => {
  // Custom Hooks
  const canvasState = useCanvasState(initialNodes, initialEdges);
  const dialogState = useDialogState();

  // Destructure for easier access
  const {
    nodes,
    edges,
    canvasName,
    historyList,
    setNodes,
    setEdges,
    setCanvasName,
    setNodesWithAggregateAdjust,
    setNodesWithSnapshot,
    getCanvasDataAsJSON,
    undo,
    redo,
    canUndo,
    canRedo,
    saveSnapshot,
  } = canvasState;

  const {
    isPropertiesDialogOpen,
    editingNode,
    editingNodeId,
    setEditingNode,
    setEditingNodeId,
    setIsPropertiesDialogOpen,
    isChatDialogOpen,
    isChatAIDialogOpen,
    isChatLoading,
    isChatAILoading,
    setIsChatDialogOpen,
    setIsChatAIDialogOpen,
    setIsChatLoading,
    setIsChatAILoading,
    isHistoryDialogOpen,
    isGeneratingArtifacts,
    setIsGeneratingArtifacts,
    handleClosePropertiesDialog,
  } = dialogState;

  // LocalStorage Hook
  const localStorageHook = useLocalStorage(
    projectId,
    canvasId,
    canvasName,
    getCanvasDataAsJSON,
    canvasState.setHistoryList,
    setCanvasName,
    setNodesWithSnapshot,
    setEdges,
    dialogState.handleCloseHistoryDialog
  );

  // Node Operations Hook
  const nodeOperations = useNodeOperations(
    nodes,
    setNodes,
    setNodesWithSnapshot,
    setEdges,
    handleClosePropertiesDialog,
    localStorageHook.handleSaveToLocalStorage
  );

  // API Operations Hook
  const apiOperations = useApiOperations(
    getCanvasDataAsJSON,
    setNodesWithSnapshot,
    setEdges,
    setIsChatLoading,
    setIsChatAILoading,
    setIsGeneratingArtifacts
  );

  // Event Handlers Hook
  const eventHandlers = useEventHandlers(
    setNodes,
    setNodesWithAggregateAdjust,
    setNodesWithSnapshot,
    setEdges,
    saveSnapshot,
    setEditingNode,
    setEditingNodeId,
    setIsPropertiesDialogOpen
  );

  // Clipboard Operations Hook
  const clipboardOperations = useClipboardOperations({
    nodes,
    edges,
    setNodesWithSnapshot,
    setEdges
  });

  // ノードタイプ拡張: BaseNodeとAggregateNodeを使用
  const nodeTypes = useMemo(
    () => ({
      event: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      command: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      actor: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      aggregate: (props: NodeProps<NodeData>) => (
        <AggregateNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      readModel: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      externalSystem: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      policy: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
      hotspot: (props: NodeProps<NodeData>) => (
        <BaseNode
          {...props}
          onNodeTextChange={nodeOperations.handleNodeTextChange}
          isEditing={editingNodeId === props.id}
        />
      ),
    }),
    [nodeOperations.handleNodeTextChange, editingNodeId]
  );

  // キーボードショートカットハンドラ（Ctrl+S, Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V）
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+S: 保存
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        localStorageHook.handleSaveToLocalStorage();
      }
      
      // Ctrl+Z: Undo
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      
      // Ctrl+Y または Ctrl+Shift+Z: Redo
      if ((event.ctrlKey || event.metaKey) && 
          (event.key === 'y' || (event.key === 'z' && event.shiftKey))) {
        event.preventDefault();
        redo();
      }

      // Ctrl+C: コピー
      if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
        event.preventDefault();
        clipboardOperations.copySelectedNodes();
      }

      // Ctrl+V: ペースト
      if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
        event.preventDefault();
        clipboardOperations.pasteNodes();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [localStorageHook, undo, redo, clipboardOperations]);

  // プロジェクトとキャンバスに関連するデータをLocalStorageから読み込む
  useEffect(() => {
    if (projectId && canvasId) {
      const canvasKey = `project_${projectId}_canvas_${canvasId}_latest`;
      const canvasJson = window.localStorage.getItem(canvasKey);
      
      if (canvasJson) {
        try {
          const canvasData = JSON.parse(canvasJson);
          if (canvasData.name) {
            setCanvasName(canvasData.name);
          }
          
          if (canvasData.data && canvasData.data.nodes && canvasData.data.edges) {
            setNodesWithAggregateAdjust(canvasData.data.nodes);
            setEdges(canvasData.data.edges);
          } else {
            setNodesWithAggregateAdjust(initialNodes);
            setEdges(initialEdges);
          }
        } catch (error) {
          console.error('キャンバスデータの読み込みに失敗しました:', error);
          setNodesWithAggregateAdjust(initialNodes);
          setEdges(initialEdges);
        }
      } else {
        setNodesWithAggregateAdjust(initialNodes);
        setEdges(initialEdges);
      }
      
      localStorageHook.loadHistoryList();
    }
  }, [projectId, canvasId]); // 依存配列から関数を除去

  return (
    <div style={{ width: "100%", height: "calc(100% - 50px)" }} data-testid="event-storming-canvas">
      {/* Properties Dialog */}
      <PropertiesDialog
        isOpen={isPropertiesDialogOpen}
        node={editingNode}
        onClose={handleClosePropertiesDialog}
        onSave={nodeOperations.handleSaveNodeProperties}
        onDelete={nodeOperations.handleDeleteNode}
      />

      {/* チャットダイアログ（Mock） */}
      <ChatDialog
        isOpen={isChatDialogOpen}
        onClose={() => setIsChatDialogOpen(false)}
        onSubmit={apiOperations.handleChatSubmit}
        isLoading={isChatLoading}
      />
      
      {/* チャットダイアログ（AI連携） */}
      <ChatDialog
        isOpen={isChatAIDialogOpen}
        onClose={() => setIsChatAIDialogOpen(false)}
        onSubmit={apiOperations.handleChatAISubmit}
        isLoading={isChatAILoading}
      />

      {/* 履歴選択ダイアログ */}
      <HistoryDialog
        isOpen={isHistoryDialogOpen}
        historyList={historyList}
        onClose={dialogState.handleCloseHistoryDialog}
        onRestore={localStorageHook.handleRestoreVersion}
      />

      {/* CanvasToolbar */}
      <CanvasToolbar
        onAddEventNode={nodeOperations.onAddEventNode}
        onAddNode={nodeOperations.onAddNode}
        onExportJSON={apiOperations.handleExportJSON}
        onImportJSON={nodeOperations.handleImportJSON}
        onOpenChatDialog={() => setIsChatDialogOpen(true)}
        onOpenChatAIDialog={() => setIsChatAIDialogOpen(true)}
        onGroupNodesToAggregate={nodeOperations.onGroupNodesToAggregate}
        onSaveToLocalStorage={localStorageHook.handleSaveToLocalStorage}
        onLoadFromLocalStorage={localStorageHook.loadFromLocalStorage}
        onOpenHistoryDialog={() => dialogState.handleOpenHistoryDialog(localStorageHook.loadHistoryList)}
        onGenerateArtifacts={apiOperations.handleGenerateArtifacts}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* 成果物生成中のローディングインジケータ */}
      {isGeneratingArtifacts && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #3498db',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              animation: 'spin 2s linear infinite',
              margin: '0 auto 10px'
            }} />
            <p>成果物を生成中です...</p>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={eventHandlers.onNodesChange}
        onEdgesChange={eventHandlers.onEdgesChange}
        onConnect={eventHandlers.onConnect}
        nodeTypes={nodeTypes}
        onNodeContextMenu={eventHandlers.onNodeContextMenu}
        onNodeDragStart={eventHandlers.onNodeDragStart}
        deleteKeyCode={["Backspace", "Delete"]}
        noDragClassName="nodrag"
        selectNodesOnDrag={true}
        multiSelectionKeyCode="Shift"
        zoomOnDoubleClick={false}
        defaultEdgeOptions={{ type: "default" }}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        fitView
      >
        <Controls />
        <MiniMap />
        {/* @ts-expect-error - reactflow's BackgroundVariant type doesn't include 'dots' */}
        <Background variant="dots" gap={12} size={1} />
      </ReactFlow>
    </div>
  );
};

export default EventStormingCanvas;
