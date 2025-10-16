import React, { useState, useRef, useEffect } from 'react';
import { NODE_TYPES, type NodeTypeDefinition } from '../types/nodeTypes';

interface NodeTypeSelectorProps {
  onAddNode: (nodeType: string) => void;
}

const NodeTypeSelector: React.FC<NodeTypeSelectorProps> = ({ onAddNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ドロップダウンの外側をクリックしたときに閉じる
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // デフォルト（Domain Event）を追加
  const handleDefaultAdd = () => {
    onAddNode('event');
  };

  // ドロップダウンを開く/閉じる
  const handleDropdownToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  // 特定の種類を選択
  const handleTypeSelect = (nodeType: string) => {
    onAddNode(nodeType);
    setIsOpen(false);
  };

  // ボタン共通スタイル
  const buttonStyle: React.CSSProperties = {
    padding: '6px 16px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    background: '#f8f8f8',
    cursor: 'pointer',
    fontSize: '1rem',
    height: '36px',
    transition: 'background 0.2s, border 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', display: 'flex' }}>
      {/* メインボタン */}
      <button
        style={{
          ...buttonStyle,
          borderTopRightRadius: '0',
          borderBottomRightRadius: '0',
          borderRight: 'none',
        }}
        onClick={handleDefaultAdd}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#e8e8e8';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#f8f8f8';
        }}
      >
        付箋を追加
      </button>

      {/* ドロップダウンボタン */}
      <button
        style={{
          ...buttonStyle,
          borderTopLeftRadius: '0',
          borderBottomLeftRadius: '0',
          padding: '6px 8px',
          minWidth: '24px',
        }}
        onClick={handleDropdownToggle}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#e8e8e8';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#f8f8f8';
        }}
      >
        ▼
      </button>

      {/* ドロップダウンメニュー */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderRadius: '4px',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            marginTop: '2px',
          }}
        >
          {NODE_TYPES.filter(nodeType => nodeType.type !== 'aggregate').map((nodeType: NodeTypeDefinition) => (
            <div
              key={nodeType.type}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                borderBottom: '1px solid #eee',
                transition: 'background 0.2s',
              }}
              onClick={() => handleTypeSelect(nodeType.type)}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
              }}
            >
              {/* 色のプレビュー */}
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  backgroundColor: nodeType.color,
                  borderRadius: '3px',
                  border: '1px solid #ccc',
                }}
              />
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                  {nodeType.name}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {nodeType.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NodeTypeSelector;
