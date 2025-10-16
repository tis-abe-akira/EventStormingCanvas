import { useState, useCallback } from "react";
import type { NodeData } from "../../components/EventStormingCanvas";

interface UseDialogStateReturn {
  // Properties Dialog
  isPropertiesDialogOpen: boolean;
  editingNode: NodeData | null;
  editingNodeId: string | null;
  setIsPropertiesDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setEditingNode: React.Dispatch<React.SetStateAction<NodeData | null>>;
  setEditingNodeId: React.Dispatch<React.SetStateAction<string | null>>;
  
  // Chat Dialogs
  isChatDialogOpen: boolean;
  isChatAIDialogOpen: boolean;
  isChatLoading: boolean;
  isChatAILoading: boolean;
  setIsChatDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsChatAIDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsChatLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setIsChatAILoading: React.Dispatch<React.SetStateAction<boolean>>;
  
  // History Dialog
  isHistoryDialogOpen: boolean;
  setIsHistoryDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  
  // Artifacts Generation
  isGeneratingArtifacts: boolean;
  setIsGeneratingArtifacts: React.Dispatch<React.SetStateAction<boolean>>;
  
  // Helper functions
  handleOpenHistoryDialog: (loadHistoryList: () => void) => void;
  handleCloseHistoryDialog: () => void;
  handleClosePropertiesDialog: () => void;
}

export function useDialogState(): UseDialogStateReturn {
  // Properties Dialog State
  const [isPropertiesDialogOpen, setIsPropertiesDialogOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<NodeData | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  
  // Chat Dialog State
  const [isChatDialogOpen, setIsChatDialogOpen] = useState(false);
  const [isChatAIDialogOpen, setIsChatAIDialogOpen] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isChatAILoading, setIsChatAILoading] = useState(false);
  
  // History Dialog State
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  
  // Artifacts Generation State
  const [isGeneratingArtifacts, setIsGeneratingArtifacts] = useState(false);

  // 履歴ダイアログを開く
  const handleOpenHistoryDialog = useCallback((loadHistoryList: () => void) => {
    loadHistoryList();
    setIsHistoryDialogOpen(true);
  }, []);

  // 履歴ダイアログを閉じる
  const handleCloseHistoryDialog = useCallback(() => {
    setIsHistoryDialogOpen(false);
  }, []);

  // プロパティダイアログの閉じるハンドラ
  const handleClosePropertiesDialog = useCallback(() => {
    setIsPropertiesDialogOpen(false);
    setEditingNode(null);
    setEditingNodeId(null); // 編集終了
  }, []);

  return {
    // Properties Dialog
    isPropertiesDialogOpen,
    editingNode,
    editingNodeId,
    setIsPropertiesDialogOpen,
    setEditingNode,
    setEditingNodeId,
    
    // Chat Dialogs
    isChatDialogOpen,
    isChatAIDialogOpen,
    isChatLoading,
    isChatAILoading,
    setIsChatDialogOpen,
    setIsChatAIDialogOpen,
    setIsChatLoading,
    setIsChatAILoading,
    
    // History Dialog
    isHistoryDialogOpen,
    setIsHistoryDialogOpen,
    
    // Artifacts Generation
    isGeneratingArtifacts,
    setIsGeneratingArtifacts,
    
    // Helper functions
    handleOpenHistoryDialog,
    handleCloseHistoryDialog,
    handleClosePropertiesDialog,
  };
}
