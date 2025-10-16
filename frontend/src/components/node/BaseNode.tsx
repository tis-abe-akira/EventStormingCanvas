import React, { useState, useEffect, useCallback, memo } from 'react';
import { Position, Handle } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Resizable } from 'react-resizable';
import type { ResizeCallbackData } from 'react-resizable';
import '../ResizableStyles.css';
import type { NodeData } from '../EventStormingCanvas';
import { getNodeTypeColor } from '../../types/nodeTypes';

// BaseNodeProps の定義
interface BaseNodeProps extends NodeProps<NodeData> {
  onNodeTextChange: (id: string, text: string) => void; // テキスト変更を通知するコールバック
  isEditing?: boolean;
}

// BaseNode コンポーネント - 全ての基本的な付箋タイプに対応
const BaseNode: React.FC<BaseNodeProps> = memo(
  ({ id, data, selected, onNodeTextChange, isEditing = false, type }) => {
    // 編集モードの状態管理
    const [localIsEditing, setLocalIsEditing] = useState(isEditing);
    const [text, setText] = useState(data.text);

    // サイズの状態管理
    const [size, setSize] = useState<{ width: number; height: number }>(
      data.size || { width: 200, height: 100 }
    );

    // data.text が変更されたときに text の状態を更新
    useEffect(() => {
      setText(data.text);
    }, [data.text]);

    // data.size が変更されたときに size の状態を更新
    useEffect(() => {
      if (data.size) {
        setSize(data.size);
      }
    }, [data.size]);

    // isEditing propが変わったらローカル状態も同期
    useEffect(() => {
      setLocalIsEditing(isEditing);
    }, [isEditing]);

    // リサイズハンドラ
    const handleResize = useCallback(
      (_: React.SyntheticEvent, { size: newSize }: ResizeCallbackData) => {
        setSize({ width: newSize.width, height: newSize.height });
      },
      [setSize]
    );

    // ダブルクリックで編集モードに切り替え
    const handleDoubleClick = useCallback(() => {
      setLocalIsEditing(true);
    }, []);

    // テキスト変更ハンドラ
    const handleTextChange = useCallback(
      (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        setText(event.target.value);
      },
      [setText]
    );

    // 編集完了時のハンドラ
    const handleInputBlur = useCallback(() => {
      setLocalIsEditing(false);
      if (text !== data.text) {
        onNodeTextChange(id, text); // 親コンポーネントにテキスト変更を通知
      }
    }, [setLocalIsEditing, text, data, id, onNodeTextChange]);

    // ノードタイプに応じた色を取得（フォールバックとしてdata.colorも使用）
    const nodeColor = data.color || getNodeTypeColor(type || 'event');

    return (
      <Resizable
        width={size.width}
        height={size.height}
        onResize={handleResize}
        minConstraints={[150, 80]}
        maxConstraints={[500, 300]}
        resizeHandles={selected ? ['se'] : []}
        handle={<div className='react-resizable-handle nodrag' />}
      >
        <div
          style={{
            padding: '10px',
            border: selected ? '2px solid #007bff' : '1px solid #ccc',
            borderRadius: '5px',
            backgroundColor: nodeColor,
            width: size.width - 20, // padding分を考慮
            height: size.height - 20, // padding分を考慮
            fontSize: '14px',
            fontWeight: 'bold',
            boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',
            overflow: 'hidden',
            position: 'relative',
            cursor: localIsEditing ? 'text' : 'grab',
          }}
          onDoubleClick={handleDoubleClick}
          className={localIsEditing ? 'nodrag' : undefined} // 編集中はドラッグ無効
        >
          {localIsEditing ? (
            <textarea
              value={text}
              onChange={handleTextChange}
              onBlur={handleInputBlur}
              autoFocus
              style={{
                width: '100%',
                height: '100%',
                boxSizing: 'border-box',
                textAlign: 'left',
                fontSize: '14px',
                fontWeight: 'bold',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'none',
                overflow: 'auto',
                padding: '0',
                margin: '0',
                lineHeight: '1.5',
                color: 'inherit',
              }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  handleInputBlur();
                }
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                wordWrap: 'break-word',
                whiteSpace: 'pre-wrap',
                textAlign: 'left',
                lineHeight: '1.5',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                cursor: 'text',
              }}
            >
              {data.text}
            </div>
          )}
          <Handle
            type='target'
            position={Position.Left}
            id='in'
            style={{ borderRadius: '3px' }}
          />
          <Handle
            type='source'
            position={Position.Right}
            id='out'
            style={{ borderRadius: '3px' }}
          />
        </div>
      </Resizable>
    );
  }
);

export default BaseNode;
