import React, { useState, useEffect, useCallback } from "react";
import { NODE_TYPES, getNodeTypeColor, getNodeTypeDefinition } from "../types/nodeTypes";

// NodeData型はEventStormingCanvas.tsxで定義されているか、
// 共通の型ファイルで定義されていることを想定しています。
// ここでは、EventStormingCanvas.tsxからエクスポートされていると仮定します。
// 必要に応じてパスを修正してください。
export interface NodeData {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type?: string; // オプション: 将来的なノード種別の拡張のため
}

interface PropertiesDialogProps {
  isOpen: boolean;
  node: NodeData | null;
  onClose: () => void;
  onSave: (updatedNode: NodeData) => void;
  onDelete: (nodeId: string) => void;
}

const PropertiesDialog: React.FC<PropertiesDialogProps> = ({
  isOpen,
  node,
  onClose,
  onSave,
  onDelete,
}) => {
  const [editText, setEditText] = useState("");
  const [editType, setEditType] = useState("event"); // ノード種類の状態
  const [editColor, setEditColor] = useState(""); // 色は種類から自動決定

  useEffect(() => {
    if (node) {
      setEditText(node.text);
      // 既存ノードの種類を設定（デフォルトはevent）
      const nodeType = node.type || "event";
      setEditType(nodeType);
      // 種類に応じた色を自動設定
      const typeColor = getNodeTypeColor(nodeType);
      setEditColor(typeColor);
    } else {
      // ノードが存在しない場合（念のため）、デフォルト値を設定
      setEditText("");
      setEditType("event");
      setEditColor(getNodeTypeColor("event"));
    }
  }, [node, isOpen]); // isOpenが変更されたときもnodeの最新の状態で初期化

  // ノード種類が変更されたときに色を自動更新
  const handleTypeChange = useCallback((newType: string) => {
    setEditType(newType);
    const newColor = getNodeTypeColor(newType);
    setEditColor(newColor);
  }, []);

  const handleSave = useCallback(() => {
    if (node) {
      // 種類と色の整合性を確保
      const finalColor = getNodeTypeColor(editType);
      onSave({ 
        ...node, 
        text: editText, 
        type: editType,
        color: finalColor 
      });
      onClose(); // 保存後にダイアログを閉じる
    }
  }, [node, editText, editType, onSave, onClose]);

  const handleDelete = useCallback(() => {
    if (node) {
      console.log("【ダイアログ】削除ボタン押下 node:", node);
      onDelete(node.id);
      onClose(); // 削除後にダイアログを閉じる
    } else {
      console.log("【ダイアログ】削除ボタン押下だがnodeがnull");
    }
  }, [node, onDelete, onClose]);

  // ダイアログの外側をクリックしたときに閉じる
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Escキーでダイアログを閉じる
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleCancel = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!isOpen || !node) {
    return null;
  }

  // 現在選択されている種類の定義を取得
  const currentTypeDefinition = getNodeTypeDefinition(editType);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "25px",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          width: "450px", // 幅を少し広げる
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          position: "relative", // 閉じるボタンの配置用
        }}
        onClick={(e) => e.stopPropagation()} // ダイアログ内のクリックがbackdropに伝播しないように
      >
        {/* 閉じるボタン */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "none",
            border: "none",
            fontSize: "1.2em",
            cursor: "pointer",
            color: "#666",
          }}
        >
          &times;
        </button>

        <h2 style={{ margin: "0 0 10px 0", fontSize: "1.5em", color: "#333" }}>
          ノードプロパティ
        </h2>

        {/* ノード種類選択 */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
            }}
          >
            ノード種類:
          </label>
          <select
            value={editType}
            onChange={(e) => handleTypeChange(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1em",
              backgroundColor: "white",
            }}
          >
            {NODE_TYPES.map((nodeType) => (
              <option key={nodeType.type} value={nodeType.type}>
                {nodeType.name} - {nodeType.description}
              </option>
            ))}
          </select>
        </div>

        {/* 色表示（読み取り専用） */}
        <div>
          <label
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
            }}
          >
            色（自動設定）:
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                backgroundColor: editColor,
                borderRadius: "4px",
                border: "2px solid #333",
                boxSizing: "border-box",
              }}
            />
            <div>
              <div style={{ fontWeight: "bold", fontSize: "14px" }}>
                {currentTypeDefinition?.name || "Unknown"}
              </div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                {editColor}
              </div>
            </div>
          </div>
          <div style={{ fontSize: "12px", color: "#888", marginTop: "5px" }}>
            ※ 色はノード種類に応じて自動的に設定されます
          </div>
        </div>

        {/* テキスト編集 */}
        <div>
          <label
            htmlFor="nodeText"
            style={{
              display: "block",
              marginBottom: "5px",
              fontWeight: "bold",
            }}
          >
            テキスト:
          </label>
          <textarea
            id="nodeText"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            style={{
              width: "calc(100% - 20px)", // padding分を考慮
              minHeight: "100px",
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "1em",
              resize: "vertical", // 垂直方向のみリサイズ可能に
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            marginTop: "15px",
          }}
        >
          {/* 削除ボタンを追加 */}
          <button
            onClick={handleDelete}
            style={{
              padding: "10px 15px",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              backgroundColor: "#dc3545", // 赤色
              color: "white",
              fontSize: "1em",
            }}
          >
            削除
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "10px 15px",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              backgroundColor: "#007bff", // 青色
              color: "white",
              fontSize: "1em",
            }}
          >
            保存
          </button>
          <button
            onClick={handleCancel}
            style={{
              padding: "10px 15px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              cursor: "pointer",
              backgroundColor: "white",
              color: "#333",
              fontSize: "1em",
            }}
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertiesDialog;
