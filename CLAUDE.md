# CLAUDE.md

このファイルは、Claude Code（claude.ai/code）がこのリポジトリで作業する際のガイダンスを日本語で提供します。

## よく使う開発コマンド

### フロントエンド開発（React + TypeScript + Vite）
```bash
cd frontend
npm install          # 依存関係のインストール
npm run dev         # HMR付き開発サーバー起動（ポート5173）
npm run build       # 本番ビルド（TypeScriptチェック＋Viteビルド）
npm run lint        # TypeScriptルールでESLint実行
npm run preview     # 本番ビルドのローカルプレビュー
```

### バックエンド開発（FastAPI + Python）
```bash
cd backend
bash run-server.sh  # FastAPIサーバーを自動リロード付きで起動
# 内部的には: uv run uvicorn app.main:app --reload を実行
```

### 開発ツール
- **Hot reload**: フロントエンド（Vite HMR）・バックエンド（uvicorn --reload）ともに自動リロード対応
- **Dynamic prompts**: サーバー再起動なしでAIプロンプトを再読み込みするには `POST /api/reload-prompts` を使用
- **TypeScript checking**: フロントエンドは厳格なTypeScriptモード＋包括的なESLintルール

## アーキテクチャ概要

EventStormingCanvasAIは、AI搭載のEvent Stormingキャンバスを提供するフルスタックアプリケーションです：

```
React Frontend (TypeScript) ←→ FastAPI Backend (Python) ←→ AI Services (OpenAI/Bedrock)
        ↓                            ↓
    LocalStorage                 External Prompts
```

### フロントエンドアーキテクチャパターン
Reactフロントエンドは、関心の分離を明確にするために**カスタムフックアーキテクチャ**を使用しています：

- **`useCanvasState`** - コアReactFlowステート管理
- **`useDialogState`** - ダイアログの表示状態管理
- **`useLocalStorage`** - プロジェクト/キャンバスデータの永続化  
- **`useNodeOperations`** - ノードのCRUD操作
- **`useApiOperations`** - バックエンドAPI呼び出し
- **`useEventHandlers`** - ReactFlowイベント処理

メインコンポーネント: `EventStormingCanvas.tsx` はこれらのフックをオーケストレーションします（803行からリファクタリング後の365行）。

### バックエンドアーキテクチャ
- **FastAPI** を使用した非ブロッキングAI操作のためのasync/await
- **マルチプロバイダーLLM**: AWS Bedrock（Claude 3.5 Sonnet）とOpenAI GPT-4oフォールバック
- **外部プロンプト管理**: `/backend/prompts/`ディレクトリ内のAIプロンプト
- **CORS有効**: ローカルフロントエンド-バックエンド統合のため

## 主要ファイルの場所

### フロントエンドコアファイル
- `src/components/EventStormingCanvas.tsx` - メインキャンバスコンポーネント
- `src/hooks/canvas/` - カスタムフック（ビジネスロジック）
- `src/services/api.ts` - バックエンドAPI通信
- `src/types/nodeTypes.ts` - イベントストーミングノードタイプ定義
- `src/utils/canvas/storageUtils.ts` - LocalStorage操作

### バックエンドコアファイル
- `app/main.py` - エンドポイントを持つFastAPIアプリケーション
- `app/llm_provider.py` - マルチプロバイダーLLM抽象化
- `app/prompt_loader.py` - 外部プロンプトファイル管理
- `prompts/` - AIシステムプロンプト（event_storming_*, artifacts_generation_*）

## データモデル

### イベントストーミングノードタイプ（8つの標準タイプ）
1. **ドメインイベント** (オレンジ) - 過去形のビジネスイベント
2. **コマンド** (青) - アクション/指示
3. **アクター** (黄) - イベントを引き起こす人/システム
4. **アグリゲート** (ピンク) - ビジネスコンセプトのクラスター
5. **リードモデル** (緑) - 情報ビュー/プロジェクション
6. **外部システム** (紫) - 外部システム
7. **ポリシー** (灰) - ビジネスルール/自動化トリガー
8. **ホットスポット/課題** (赤) - 問題/ボトルネック

### データストレージ戦略
- **プロジェクト**: メタデータを持つルートレベルのコンテナ
- **キャンバス**: プロジェクト内のReactFlowノード/エッジデータ
- **履歴**: タイムスタンプベースのスナップショットによるバージョン管理
- **LocalStorageキー**: `"eventStormingRoot"`, `"project_{id}_canvas_{id}_latest"`

## APIエンドポイント

- `POST /api/generate-nodes` - テスト用のモックノード生成
- `POST /api/generate-nodes-ai` - AI駆動のイベントストーミング生成
- `POST /api/generate-artifacts` - キャンバスからユースケース＆データモデルを生成
- `POST /api/reload-prompts` - 外部プロンプトファイルを再読み込み（開発ユーティリティ）

## AI統合

### LLMプロバイダー戦略
- **プライマリ**: AWS Bedrock（Claude 3.5 Sonnet） - AWS資格情報が必要
- **フォールバック**: OpenAI GPT-4o - OPENAI_API_KEYが必要
- **資格情報の有無に基づく自動フェイルオーバー**

### 環境変数
```bash
# AWS Bedrock（オプション - OpenAIにフォールバック）
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_DEFAULT_REGION=us-east-1

# OpenAI（フォールバックとして必須）
OPENAI_API_KEY=your_openai_key
```

### プロンプト管理
- AIプロンプトは`/backend/prompts/`内の外部`.txt`ファイルとして保存
- APIエンドポイントを介してプロンプトを動的に再読み込み
- バージョン管理されたプロンプトの進化
- 異なる生成アスペクトのための構造化セクション

## Undo/Redoアーキテクチャ

EventStormingCanvasでは、ユーザビリティを重視したUndo/Redo機能を実装しています。

### 基本設計思想
- **記録すべき操作**: ノード追加、削除、プロパティ変更、エッジ接続など、明示的なユーザー操作
- **記録しない操作**: DnD中の位置変更、選択状態変更、サイズ変更中など、一時的・中間状態の操作

### 実装アーキテクチャ

#### 1. スナップショット管理 (`useCanvasState.ts`)
```typescript
// Undo/Redoスタック（最大50件）
const undoStack = useRef<CanvasSnapshot[]>([]);
const redoStack = useRef<CanvasSnapshot[]>([]>);

interface CanvasSnapshot {
  nodes: Node<NodeData>[];
  edges: Edge[];
}
```

#### 2. 二重更新関数パターン
- **`setNodesWithSnapshot`**: 明示的操作用（スナップショット保存あり）
- **`setNodesWithAggregateAdjust`**: 軽量操作用（スナップショット保存なし）

#### 3. DnD操作の最適化 (`useEventHandlers.ts`)
```typescript
// ドラッグ開始時のみスナップショットを保存
const onNodeDragStart: NodeDragHandler = useCallback(
  (_event, _node) => {
    if (!isDragging.current) {
      saveSnapshot();  // 1回のみ保存
      isDragging.current = true;
    }
  },
  [saveSnapshot]
);

// 位置変更中はスナップショット無し
const hasPositionChange = changes.some((c) => c.type === "position");
if (hasPositionChange) {
  setNodesWithAggregateAdjust((nds) => applyNodeChanges(changes, nds));
}
```

### 操作別の記録戦略

| 操作種別 | 記録方法 | 理由 |
|---------|---------|------|
| ノード追加・削除 | `setNodesWithSnapshot` | 重要な構造変更 |
| プロパティ変更 | `setNodesWithSnapshot` | 明示的なデータ変更 |
| エッジ接続 | `saveSnapshot` + 通常更新 | 関係性の変更 |
| DnD開始 | `saveSnapshot`（1回のみ） | 移動前の状態を保存 |
| DnD中の位置変更 | `setNodesWithAggregateAdjust` | 中間状態は記録しない |
| 選択状態変更 | `setNodesWithAggregateAdjust` | UI状態のみの変更 |

### パフォーマンス最適化
- **履歴サイズ制限**: 最大50件でメモリ使用量を制御
- **Deep Clone**: `JSON.parse(JSON.stringify())` でスナップショット作成
- **条件分岐**: 操作タイプに応じた適切な更新関数選択
- **フラグ管理**: `isDragging` でDnD中の重複記録を防止

### キーボードショートカット
- **Ctrl+Z (Cmd+Z)**: Undo
- **Ctrl+Y (Cmd+Y)**: Redo

この設計により、直感的で高速なUndo/Redo操作を実現しています。

## コピーペースト機能

EventStormingCanvasでは、ノードの効率的な複製を可能にするコピーペースト機能を実装しています。

### 基本設計思想
- **選択ベース操作**: 複数ノードの同時選択・操作に対応
- **関係性保持**: ノード間のエッジ接続を維持してコピー
- **重複回避**: 自動オフセットでペースト位置を調整
- **Undo/Redo互換**: 既存の履歴機能と完全統合

### 実装アーキテクチャ

#### 1. クリップボード管理 (`useClipboardOperations.ts`)
```typescript
interface ClipboardData {
  nodes: Node<NodeData>[];
  edges: Edge[];
  timestamp: number;
}

// メモリベースクリップボード + ブラウザクリップボードのハイブリッド方式
const clipboardRef = useRef<ClipboardData | null>(null);
```

#### 2. コピー操作の実装
```typescript
const copySelectedNodes = useCallback(() => {
  const selectedNodes = nodes.filter(node => node.selected);
  const selectedNodeIds = new Set(selectedNodes.map(node => node.id));
  
  // 選択ノード間のエッジのみを抽出
  const selectedEdges = edges.filter(edge => 
    selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
  );
  
  // クリップボードデータを保存
  clipboardRef.current = { nodes: selectedNodes, edges: selectedEdges, timestamp: Date.now() };
}, [nodes, edges]);
```

#### 3. ペースト操作の実装
```typescript
const pasteNodes = useCallback(() => {
  // 新しいID生成とマッピング
  const idMapping = new Map<string, string>();
  const newNodes = clipboardNodes.map((node, index) => {
    const newId = `${node.data.type || 'node'}-${Date.now()}-copy-${index}`;
    idMapping.set(node.id, newId);
    
    return {
      ...node,
      id: newId,
      position: { x: node.position.x + 20, y: node.position.y + 20 }, // 20pxオフセット
      selected: false
    };
  });
  
  // エッジのID更新
  const newEdges = clipboardEdges.map((edge, index) => ({
    ...edge,
    id: `edge-${Date.now()}-copy-${index}`,
    source: idMapping.get(edge.source),
    target: idMapping.get(edge.target)
  }));
}, [setNodesWithSnapshot, setEdges]);
```

### 操作仕様

#### キーボードショートカット
- **Ctrl+C (Cmd+C)**: 選択されたノードをコピー
- **Ctrl+V (Cmd+V)**: ノードをペースト

#### 動作詳細
| 操作 | 動作内容 | 備考 |
|------|---------|------|
| コピー | 選択ノード + 内部エッジを抽出 | 外部エッジは除外 |
| ペースト | 新ID生成 + 20pxオフセット配置 | 既存選択は解除 |
| ID生成 | `${nodeType}-${timestamp}-copy-${index}` | 重複防止 |
| エッジ再接続 | IDマッピングで関係性復元 | ペーストノード間のみ |

### パフォーマンス最適化
- **メモリベース**: ブラウザ内でのクリップボード管理
- **選択的コピー**: 不要なエッジを除外して軽量化
- **バッチ処理**: ノード・エッジを一括で更新
- **スナップショット統合**: `setNodesWithSnapshot` でUndo/Redo対応

### ブラウザ互換性
- **Modern Clipboard API**: `navigator.clipboard` を優先使用
- **フォールバック対応**: API未対応時の graceful degradation
- **Cross-platform**: Windows/Mac のキーバインド自動判定

この実装により、EventStormingセッションでのパターン再利用とワークフロー効率化を実現しています。

## 開発パターン

### フロントエンドパターン
- **カスタムフック**: UIコンポーネントからビジネスロジックを分離
- **サービスレイヤー**: API呼び出しを`/services/`に分離
- **ファクトリーパターン**: ノード生成は型ごとのファクトリで実装
- **リポジトリパターン**: データ永続化の抽象化

### バックエンドパターン
- **依存性注入**: LLMプロバイダーの抽象化
- **ストラテジーパターン**: マルチプロバイダーLLM選択
- **外部設定**: プロンプトファイルをコードから分離
- **包括的なエラーハンドリング**: クライアントに優しいエラーレスポンス

## コード品質ツール

### フロントエンド
- **ESLint**: React hooksルール対応のTypeScript lint
- **TypeScript**: 厳格モード＋包括的な型チェック
- **Vite**: 高速ビルド＆HMR開発体験

### バックエンド
- **uv**: 高速なPythonパッケージマネージャ（pipより速い）
- **構造化ロギング**: 詳細な操作ログ
- **Pydantic**: リクエスト/レスポンスのバリデーション
- **ASGI**: uvicornによる非同期サーバ

## テスト＆デバッグ

### 開発ユーティリティ
- **React DevTools**: コンポーネントデバッグ
- **FastAPI Docs**: `http://localhost:8000/docs` で自動生成APIドキュメント
- **Console Logging**: フロントエンドの状態変化をブラウザコンソールに出力
- **Backend Logging**: タイムスタンプ・レベル付きの構造化ログ

### よく使うデバッグ手法
- カスタムフック内で `console.log` を使い状態変化を追跡
- ブラウザのNetworkタブでAPI呼び出しを確認
- FastAPIの自動ドキュメントでAPIテスト
- ブラウザDevToolsでLocalStorageのデータ永続化を確認
