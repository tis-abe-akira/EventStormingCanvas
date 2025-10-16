import React, { useState } from "react";

interface ChatDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: string) => Promise<void>;
  isLoading?: boolean;
}

const ChatDialog: React.FC<ChatDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setError("要件を入力してください");
      return;
    }
    setError("");
    await onSubmit(input);
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.3)",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
          padding: 24,
          minWidth: 340,
          maxWidth: 400,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
            color: "#888",
          }}
        >
          &times;
        </button>
        <h3 style={{ margin: 0, fontSize: "1.2rem" }}>
          チャットで要件を伝える
        </h3>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            placeholder="例: ユーザー登録から認証までの業務フローを作って"
            style={{
              resize: "vertical",
              width: "100%",
              fontSize: 16,
              padding: 8,
              borderRadius: 4,
              border: "1px solid #ccc",
            }}
            disabled={isLoading}
          />
          {error && (
            <div style={{ color: "#d32f2f", fontSize: 13 }}>{error}</div>
          )}
          <button
            type="submit"
            style={{
              padding: "8px 0",
              borderRadius: 4,
              background: "#007bff",
              color: "#fff",
              border: "none",
              fontWeight: 600,
              fontSize: 16,
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.7 : 1,
            }}
            disabled={isLoading}
          >
            {isLoading ? "送信中..." : "サブミット"}
          </button>
        </form>
        <div style={{ fontSize: 13, color: "#888", marginTop: 8 }}>
          バックエンドに要件を送信し、AIで付箋を生成します。
        </div>
      </div>
    </div>
  );
};

export default ChatDialog;
