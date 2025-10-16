import React, { useState, useEffect } from "react";
import type { ProjectData } from "../services/projectStorage";
import {
  getAllProjects,
  createProject,
  deleteProject,
} from "../services/projectStorage";

interface ProjectSelectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
}

const ProjectSelectDialog: React.FC<ProjectSelectDialogProps> = ({
  isOpen,
  onClose,
  onSelectProject,
}) => {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // プロジェクト一覧を取得
  useEffect(() => {
    if (isOpen) {
      loadProjects();
    }
  }, [isOpen]);

  // プロジェクト一覧を読み込む
  const loadProjects = () => {
    const projectList = getAllProjects();
    setProjects(projectList);
  };

  // 新規プロジェクト作成フォームの表示切替
  const toggleCreateForm = () => {
    setIsCreating(!isCreating);
    setNewProjectName("");
    setNewProjectDescription("");
  };

  // 新規プロジェクト作成
  const handleCreateProject = () => {
    if (!newProjectName.trim()) {
      alert("プロジェクト名を入力してください");
      return;
    }

    const project = createProject(newProjectName, newProjectDescription);
    setProjects([...projects, project]);
    setIsCreating(false);
    setNewProjectName("");
    setNewProjectDescription("");
  };

  // プロジェクト削除
  const handleDeleteProject = (projectId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (window.confirm("このプロジェクトを削除してもよろしいですか？")) {
      deleteProject(projectId);
      loadProjects();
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
        <h2 style={{ marginTop: 0 }}>プロジェクト選択</h2>

        {/* プロジェクト一覧 */}
        {projects.length > 0 ? (
          <div>
            <h3>既存のプロジェクト</h3>
            <div
              style={{
                display: "grid",
                gap: "10px",
                marginBottom: "20px",
              }}
            >
              {projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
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
                    <div style={{ fontWeight: "bold" }}>{project.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>
                      {project.description}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "#999" }}>
                      最終更新: {new Date(project.updatedAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteProject(project.id, e)}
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
          <p>
            プロジェクトがありません。新しいプロジェクトを作成してください。
          </p>
        )}

        {/* 新規プロジェクト作成フォーム */}
        {isCreating ? (
          <div
            style={{
              marginTop: "20px",
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "4px",
            }}
          >
            <h3 style={{ marginTop: 0 }}>新規プロジェクト作成</h3>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ display: "block", marginBottom: "5px" }}>
                プロジェクト名:
              </label>
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                }}
              />
            </div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px" }}>
                説明:
              </label>
              <textarea
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #ddd",
                  minHeight: "80px",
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
                onClick={handleCreateProject}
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
            新規プロジェクト作成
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

export default ProjectSelectDialog;
