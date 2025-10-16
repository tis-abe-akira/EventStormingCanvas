import React, { useState, useCallback, memo } from 'react';
import type { NodeProps } from 'reactflow';
import type { NodeData } from '../EventStormingCanvas';

interface AggregateNodeProps extends NodeProps<NodeData> {
  onNodeTextChange?: (id: string, text: string) => void;
  isEditing?: boolean;
}

/**
 * Aggregateノードのカスタムコンポーネント
 * グループの枠として表示し、子ノードを内包する
 */
const AggregateNode: React.FC<AggregateNodeProps> = memo(
  ({ id, data, selected, onNodeTextChange }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [text, setText] = useState(data.text || 'Aggregate');

    // テキスト変更ハンドラ
    const handleTextChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value);
      },
      [setText]
    );

    // 編集完了時のハンドラ
    const handleInputBlur = useCallback(() => {
      setIsEditing(false);
      if (text !== data.text && onNodeTextChange) {
        onNodeTextChange(id, text);
      }
    }, [setIsEditing, text, data.text, id, onNodeTextChange]);

    // ダブルクリックで編集モードに切り替え
    const handleDoubleClick = useCallback(() => {
      setIsEditing(true);
    }, [setIsEditing]);

    return (
      <div
        style={{
          background: data.color || '#b3e5fc',
          border: selected ? '2px solid #0288d1' : '1.5px solid #90caf9',
          borderRadius: 12,
          width: data.width || 300,
          height: data.height || 200,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          position: 'relative',
          zIndex: -1,
          display: 'flex',
          flexDirection: 'column',
          padding: '40px 12px 12px', // 上部パディングを40pxに縮小、左右下部は12px
          fontWeight: 700,
          fontSize: 18,
          color: '#01579b',
          userSelect: 'none',
        }}
        onDoubleClick={handleDoubleClick}
      >
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            position: 'absolute',
            top: 8, // タイトルの位置を少し上に調整
            left: 12,
            right: 12,
            background: data.color || '#f8bbd9',
            padding: '4px 8px',
            borderRadius: '6px',
            textAlign: 'center', // タイトルを中央揃えに
          }}
        >
          {isEditing ? (
            <input
              value={text}
              onChange={handleTextChange}
              onBlur={handleInputBlur}
              autoFocus
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'inherit',
                font: 'inherit',
                width: '80%',
                padding: '0',
              }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleInputBlur();
                }
              }}
            />
          ) : (
            <>🗂️ {text}</>
          )}
        </span>
      </div>
    );
  }
);

export default AggregateNode;
