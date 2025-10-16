import React, { useState, useEffect } from "react";
import type { CanvasData } from "../services/projectStorage";
import {
  getProject,
  getProjectCanvases,
  createCanvas,
  deleteCanvas,
} from "../services/projectStorage";

interface CanvasSelectDialogProps {
  isOpen: boolean;
  projectId: string;
  onClose: () => void;
  onSelectCanvas: (projectId: string, canvasId: string) => void;
  onBackToProjects: () => void;
}

const CanvasSelectDialog: React.FC<CanvasSelectDialogProps> = ({
  isOpen,
  projectId,
  onClose,
  onSelectCanvas,
  onBackToProjects,
}) => {
  const [canvases, setCanvases] = useState<CanvasData[]>([]);
  const [projectName, setProjectName] = useState("");
  const [newCanvasName, setNewCanvasName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // キャンバス一覧を取得
  useEffect(() => {
    if (isOpen && projectId) {
      loadCanvases();
      loadProjectName();
    }
  }, [isOpen, projectId]);

  // プロジェクト名を読み込む
  const loadProjectName = () => {
    const project = getProject(projectId);
    if (project) {
      setProjectName(project.name);
    }
  };

  // キャンバス一覧を読み込む
  const loadCanvases = () => {
    const canvasList = getProjectCanvases(projectId);
    setCanvases(canvasList);
  };

  // 新規キャンバス作成フォームの表示切替
  const toggleCreateForm = () => {
    setIsCreating(!isCreating);
    setNewCanvasName("");
  };

  // 新規キャンバス作成
  const handleCreateCanvas = () => {
    if (!newCanvasName.trim()) {
      alert("キャンバス名を入力してください");
      return;
    }

    const canvas = createCanvas(projectId, newCanvasName);
    if (canvas) {
      setCanvases([...canvases, canvas]);
      setIsCreating(false);
      setNewCanvasName("");
    } else {
      alert("キャンバスの作成に失敗しました");
    }
  };

  // キャンバス削除
  const handleDeleteCanvas = (canvasId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (window.confirm("このキャンバスを削除してもよろしいですか？")) {
      deleteCanvas(projectId, canvasId);
      loadCanvases();
    }
  };

  // ダイアログが閉じている場合は何も表示しない
  if (!isOpen) return null;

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
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "20px",
          borderRadius: "8px",
          width: "500px",
          maxWidth: "90%",
          maxHeight: "80vh",
          overflow: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "15px",
          }}
        >
          <button
            onClick={onBackToProjects}
            style={{
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              padding: "5px",
              marginRight: "10px",
              fontSize: "1.2rem",
            }}
          >
            ←
          </button>
          <h2 style={{ margin: 0 }}>{projectName} のキャンバス</h2>
        </div>

        {/* キャンバス一覧 */}
        {canvases.length > 0 ? (
          <div>
            <div
              style={{
                display: "grid",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              {canvases.map((canvas) => (
                <div
                  key={canvas.id}
                  onClick={() => onSelectCanvas(projectId, canvas.id)}
                  style={{
                    padding: "10px",
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: "bold" }}>{canvas.name}</div>
                    <div style={{ fontSize: "0.7rem", color: "#999" }}>
                      作成日: {new Date(canvas.createdAt).toLocaleString()}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#999" }}>
                      最終更新: {new Date(canvas.updatedAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteCanvas(canvas.id, e)}
                    style={{
                      backgroundColor: "#ff4d4f",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      padding: "5px 10px",
                      cursor: "pointer",
                    }}
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p>キャンバスがありません。新しいキャンバスを作成してください。</p>
        )}

        {/* 新規キャンバス作成フォーム */}
        {isCreating ? (
          <div
            style={{
              marginTop: "20px",
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "4px",
            }}
          >
            <h3 style={{ marginTop: 0 }}>新規キャンバス作成</h3>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px" }}>
                キャンバス名:
              </label>
              <input
                type="text"
                value={newCanvasName}
                onChange={(e) => setNewCanvasName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                onClick={toggleCreateForm}
                style={{
                  padding: "8px 15px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                  backgroundColor: "#f5f5f5",
                  cursor: "pointer",
                }}
              >
                キャンセル
              </button>
              <button
                onClick={handleCreateCanvas}
                style={{
                  padding: "8px 15px",
                  borderRadius: "4px",
                  border: "none",
                  backgroundColor: "#1890ff",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                作成
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={toggleCreateForm}
            style={{
              padding: "8px 15px",
              borderRadius: "4px",
              border: "none",
              backgroundColor: "#52c41a",
              color: "white",
              cursor: "pointer",
              marginTop: "10px",
            }}
          >
            新規キャンバス作成
          </button>
        )}

        {/* 閉じるボタン */}
        <div
          style={{
            marginTop: "20px",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "8px 15px",
              borderRadius: "4px",
              border: "1px solid #ddd",
              backgroundColor: "#f5f5f5",
              cursor: "pointer",
            }}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};

export default CanvasSelectDialog;
