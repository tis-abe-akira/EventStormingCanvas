import React, { useRef, useState } from 'react';
import NodeTypeSelector from './NodeTypeSelector';

interface CanvasToolbarProps {
  onAddEventNode?: () => void; // 後方互換性のため残すがオプショナル
  onAddNode: (nodeType: string) => void; // 追加: 汎用Node追加
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onOpenChatDialog: () => void;
  onOpenChatAIDialog: () => void;
  onGroupNodesToAggregate: () => void; // 追加: Aggregateグルーピング
  onSaveToLocalStorage: (maxVersions?: number) => void; // 追加: LocalStorage保存
  onLoadFromLocalStorage: () => boolean; // 追加: LocalStorage読み込み
  onOpenHistoryDialog: () => void; // 追加: 履歴ダイアログを開く
  onGenerateArtifacts: () => void; // 追加: 成果物生成
  onUndo: () => void; // 追加: Undo機能
  onRedo: () => void; // 追加: Redo機能
  canUndo: boolean; // 追加: Undo可能かどうか
  canRedo: boolean; // 追加: Redo可能かどうか
}

const CanvasToolbar: React.FC<CanvasToolbarProps> = ({
  onAddNode,
  onExportJSON,
  onImportJSON,
  onOpenChatDialog,
  onOpenChatAIDialog,
  onGroupNodesToAggregate,
  onSaveToLocalStorage,
  onLoadFromLocalStorage,
  onOpenHistoryDialog,
  onGenerateArtifacts,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ボタン押下状態の管理
  const [pressedButton, setPressedButton] = useState<string | null>(null);

  // ボタン共通スタイル
  const getButtonStyle = (buttonId: string, isDisabled = false) => ({
    padding: '6px 16px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    background: '#f8f8f8',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    fontSize: '1rem',
    margin: 0,
    height: '36px',
    transition: 'all 0.1s ease',
    outline: 'none',
    transform: pressedButton === buttonId ? 'translateY(1px)' : 'translateY(0)',
    boxShadow: pressedButton === buttonId 
      ? '0 1px 2px rgba(0,0,0,0.2)' 
      : '0 2px 4px rgba(0,0,0,0.1)',
  });

  // ボタン押下ハンドラ
  const handleButtonPress = (buttonId: string, callback: () => void) => {
    setPressedButton(buttonId);
    setTimeout(() => {
      callback();
      setTimeout(() => setPressedButton(null), 100);
    }, 50);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        margin: '16px 0 24px 0',
        gap: '16px',
      }}
    >
      <NodeTypeSelector onAddNode={onAddNode} />
      <button 
        style={{
          ...getButtonStyle('undo', !canUndo),
          background: canUndo ? '#e3f2fd' : '#f5f5f5',
          color: canUndo ? '#1976d2' : '#999',
        }}
        onClick={() => handleButtonPress('undo', onUndo)}
        disabled={!canUndo}
        title="元に戻す (Ctrl+Z)"
      >
        ↶ 元に戻す
      </button>
      <button 
        style={{
          ...getButtonStyle('redo', !canRedo),
          background: canRedo ? '#e8f5e8' : '#f5f5f5',
          color: canRedo ? '#388e3c' : '#999',
        }}
        onClick={() => handleButtonPress('redo', onRedo)}
        disabled={!canRedo}
        title="やり直し (Ctrl+Y)"
      >
        ↷ やり直し
      </button>
      <button 
        style={getButtonStyle('export')} 
        onClick={() => handleButtonPress('export', onExportJSON)}
      >
        JSONエクスポート
      </button>
      <button 
        style={getButtonStyle('import')} 
        onClick={() => handleButtonPress('import', () => fileInputRef.current?.click())}
      >
        JSONインポート
      </button>
      {/* Mockボタンは非表示にするが、機能は残す */}
      <button 
        style={{ 
          ...getButtonStyle('mock'), 
          display: 'none' // 非表示にする
        }} 
        onClick={onOpenChatDialog}
      >
        チャットで要件を伝える（Mock）
      </button>
      <button 
        style={getButtonStyle('chat')} 
        onClick={() => handleButtonPress('chat', onOpenChatAIDialog)}
      >
        チャットで要件を伝える（AI連携）
      </button>
      <button 
        style={getButtonStyle('group')} 
        onClick={() => handleButtonPress('group', onGroupNodesToAggregate)}
      >
        選択ノードをAggregate化
      </button>
      <button 
        style={getButtonStyle('save')} 
        onClick={() => handleButtonPress('save', () => onSaveToLocalStorage())}
      >
        保存
      </button>
      <button 
        style={getButtonStyle('load')} 
        onClick={() => handleButtonPress('load', onLoadFromLocalStorage)}
      >
        最新を復元
      </button>
      <button 
        style={getButtonStyle('history')} 
        onClick={() => handleButtonPress('history', onOpenHistoryDialog)}
      >
        履歴から復元
      </button>
      <button 
        style={{
          ...getButtonStyle('artifacts'),
          background: '#4CAF50',
          color: 'white',
          fontWeight: 'bold',
          border: '1px solid #388E3C'
        }}
        onClick={() => handleButtonPress('artifacts', onGenerateArtifacts)}
      >
        成果物作成(AI)
      </button>
      <input
        ref={fileInputRef}
        type='file'
        accept='application/json'
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            onImportJSON(e.target.files[0]);
            e.target.value = ''; // 同じファイルを連続で選択できるように
          }
        }}
      />
    </div>
  );
};

export default CanvasToolbar;
