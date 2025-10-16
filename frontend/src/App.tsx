import { useState, useEffect } from "react";
import EventStormingCanvas from "./components/EventStormingCanvas";
import ProjectSelectDialog from "./components/ProjectSelectDialog";
import CanvasSelectDialog from "./components/CanvasSelectDialog";
import "./App.css";

function App() {
  // 状態管理
  const [isProjectSelectOpen, setIsProjectSelectOpen] = useState(false);
  const [isCanvasSelectOpen, setIsCanvasSelectOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedCanvasId, setSelectedCanvasId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>("");
  const [canvasName, setCanvasName] = useState<string>("");

  // アプリ起動時にプロジェクト選択ダイアログを表示
  useEffect(() => {
    // LocalStorageから前回選択したプロジェクトとキャンバスを取得
    const lastProjectId = localStorage.getItem("eventStorming_lastProjectId");
    const lastCanvasId = localStorage.getItem("eventStorming_lastCanvasId");

    if (lastProjectId && lastCanvasId) {
      // 前回の選択があれば、それを使用
      setSelectedProjectId(lastProjectId);
      setSelectedCanvasId(lastCanvasId);
      
      // プロジェクト名とキャンバス名を取得（実際のデータは後でロードされる）
      updateProjectAndCanvasNames(lastProjectId, lastCanvasId);
    } else {
      // 前回の選択がなければ、プロジェクト選択ダイアログを表示
      setIsProjectSelectOpen(true);
    }
  }, []);

  // プロジェクト名とキャンバス名を更新
  const updateProjectAndCanvasNames = (projectId: string, canvasId: string) => {
    // projectStorage.tsから直接インポートして使用することも可能ですが、
    // 循環参照を避けるため、ここではシンプルに実装
    try {
      const projectsJson = localStorage.getItem("eventStormingRoot");
      if (projectsJson) {
        const projects = JSON.parse(projectsJson);
        const project = projects.find((p: { id: string; name: string }) => p.id === projectId);
        if (project) {
          setProjectName(project.name);
        }
      }

      const canvasKey = `project_${projectId}_canvas_${canvasId}_latest`;
      const canvasJson = localStorage.getItem(canvasKey);
      if (canvasJson) {
        const canvas = JSON.parse(canvasJson);
        if (canvas) {
          setCanvasName(canvas.name);
        }
      }
    } catch (error) {
      console.error("名前の取得に失敗しました:", error);
    }
  };

  // プロジェクト選択ハンドラ
  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsProjectSelectOpen(false);
    setIsCanvasSelectOpen(true);
    
    // 選択したプロジェクトIDをLocalStorageに保存
    localStorage.setItem("eventStorming_lastProjectId", projectId);
  };

  // キャンバス選択ハンドラ
  const handleSelectCanvas = (projectId: string, canvasId: string) => {
    setSelectedCanvasId(canvasId);
    setIsCanvasSelectOpen(false);
    
    // 選択したキャンバスIDをLocalStorageに保存
    localStorage.setItem("eventStorming_lastCanvasId", canvasId);
    
    // プロジェクト名とキャンバス名を更新
    updateProjectAndCanvasNames(projectId, canvasId);
  };

  // プロジェクト選択に戻るハンドラ
  const handleBackToProjects = () => {
    setIsCanvasSelectOpen(false);
    setIsProjectSelectOpen(true);
  };

  // プロジェクト選択ボタンクリックハンドラ
  const handleProjectButtonClick = () => {
    setIsProjectSelectOpen(true);
  };

  // キャンバス選択ボタンクリックハンドラ
  const handleCanvasButtonClick = () => {
    if (selectedProjectId) {
      setIsCanvasSelectOpen(true);
    } else {
      setIsProjectSelectOpen(true);
    }
  };

  return (
    <div className="App" style={{ width: "100vw", height: "100vh" }}>
      {/* ヘッダー */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        padding: "10px 20px",
        borderBottom: "1px solid #eee"
      }}>
        <h2
          style={{
            fontSize: "1.7rem",
            fontWeight: 700,
            margin: 0,
            letterSpacing: "0.01em",
          }}
        >
          EventStorming Canvas
        </h2>
        
        {/* プロジェクト・キャンバス情報とボタン */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          {selectedProjectId && (
            <>
              <div>
                <span style={{ fontSize: "0.8rem", color: "#666" }}>プロジェクト: </span>
                <button
                  onClick={handleProjectButtonClick}
                  style={{
                    backgroundColor: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#1890ff",
                    padding: "2px 5px",
                    fontWeight: "bold",
                  }}
                >
                  {projectName || "不明なプロジェクト"}
                </button>
              </div>
              
              {selectedCanvasId && (
                <div>
                  <span style={{ fontSize: "0.8rem", color: "#666" }}>キャンバス: </span>
                  <button
                    onClick={handleCanvasButtonClick}
                    style={{
                      backgroundColor: "transparent",
                      border: "none",
                      cursor: "pointer",
                      color: "#1890ff",
                      padding: "2px 5px",
                      fontWeight: "bold",
                    }}
                  >
                    {canvasName || "不明なキャンバス"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* メインコンテンツ */}
      {selectedProjectId && selectedCanvasId ? (
        <EventStormingCanvas 
          projectId={selectedProjectId} 
          canvasId={selectedCanvasId} 
        />
      ) : (
        <div style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          height: "calc(100% - 60px)",
          flexDirection: "column",
          gap: "20px"
        }}>
          <p>プロジェクトとキャンバスを選択してください</p>
          <button
            onClick={handleProjectButtonClick}
            style={{
              padding: "10px 20px",
              backgroundColor: "#1890ff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            プロジェクト選択
          </button>
        </div>
      )}
      
      {/* ダイアログ */}
      <ProjectSelectDialog
        isOpen={isProjectSelectOpen}
        onClose={() => setIsProjectSelectOpen(false)}
        onSelectProject={handleSelectProject}
      />
      
      <CanvasSelectDialog
        isOpen={isCanvasSelectOpen}
        projectId={selectedProjectId || ""}
        onClose={() => setIsCanvasSelectOpen(false)}
        onSelectCanvas={handleSelectCanvas}
        onBackToProjects={handleBackToProjects}
      />
    </div>
  );
}

export default App;
