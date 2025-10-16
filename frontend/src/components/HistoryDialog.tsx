import React from 'react';
import type { HistoryItem } from '../services/projectStorage';

interface HistoryDialogProps {
  isOpen: boolean;
  historyList: HistoryItem[];
  onClose: () => void;
  onRestore: (key: string) => void;
}

/**
 * 履歴選択ダイアログコンポーネント
 * LocalStorageに保存された過去のキャンバス状態を一覧表示し、
 * 選択して復元できるようにする
 */
const HistoryDialog: React.FC<HistoryDialogProps> = ({
  isOpen,
  historyList,
  onClose,
  onRestore,
}) => {
  // ダイアログが閉じている場合は何も表示しない
  if (!isOpen) return null;

  // 履歴が空の場合のメッセージ
  if (historyList.length === 0) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            width: '400px',
            maxWidth: '90%',
          }}
        >
          <h2 style={{ marginTop: 0 }}>履歴</h2>
          <p>保存された履歴がありません。</p>
          <div style={{ textAlign: 'right', marginTop: '20px' }}>
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px',
                backgroundColor: '#f0f0f0',
                border: '1px solid #ccc',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 履歴リストを新しい順に並べ替え
  const sortedHistory = [...historyList].sort((a, b) => {
    return b.timestamp.localeCompare(a.timestamp);
  });

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          width: '600px',
          maxWidth: '90%',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <h2 style={{ marginTop: 0 }}>履歴から復元</h2>
        <div
          style={{
            overflowY: 'auto',
            maxHeight: '60vh',
            marginBottom: '20px',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #ddd' }}>日時</th>
                <th style={{ textAlign: 'left', padding: '8px', borderBottom: '1px solid #ddd' }}>説明</th>
                <th style={{ textAlign: 'center', padding: '8px', borderBottom: '1px solid #ddd' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {sortedHistory.map((item) => (
                <tr key={item.key} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px' }}>{item.date}</td>
                  <td style={{ padding: '8px' }}>{item.description}</td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button
                      onClick={() => onRestore(item.key)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#e7f3ff',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      復元
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ textAlign: 'right', marginTop: 'auto' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              marginLeft: '10px',
            }}
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryDialog;
