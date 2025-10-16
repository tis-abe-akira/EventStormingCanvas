# EventStormingCanvasAI - Frontend

AI搭載のEvent Stormingキャンバスアプリケーションのフロントエンド（React + TypeScript + Vite）

## 開発環境

### 前提条件
- Node.js 18+ 
- npm 9+

### セットアップ
```bash
npm install          # 依存関係のインストール
npm run dev         # HMR付き開発サーバー起動（ポート5173）
npm run build       # 本番ビルド（TypeScriptチェック＋Viteビルド）
npm run lint        # TypeScriptルールでESLint実行
npm run preview     # 本番ビルドのローカルプレビュー
```

## 主要機能

### Event Stormingキャンバス
- **8種類のノード**: ドメインイベント、コマンド、アクター、アグリゲート、リードモデル、外部システム、ポリシー、ホットスポット
- **ReactFlow統合**: ドラッグ&ドロップ、ズーム、パン操作対応
- **リアルタイム編集**: ノードテキストのインライン編集
- **プロジェクト管理**: 複数プロジェクト・キャンバスの管理

### キーボードショートカット
- **Ctrl+S (Cmd+S)**: キャンバス保存
- **Ctrl+Z (Cmd+Z)**: Undo（元に戻す）
- **Ctrl+Y (Cmd+Y)**: Redo（やり直し）
- **Ctrl+C (Cmd+C)**: 選択ノードをコピー
- **Ctrl+V (Cmd+V)**: ノードをペースト

### 操作機能
- **Undo/Redo**: 最大50件の操作履歴管理
- **コピーペースト**: 複数ノード選択・関係性保持コピー
- **Local Storage**: プロジェクト・キャンバスデータの永続化
- **JSON Import/Export**: キャンバスデータの入出力

### AI統合
- **ノード生成**: テキスト入力からEvent Stormingノードを自動生成
- **成果物生成**: キャンバスからユースケース仕様書・データモデルを生成
- **マルチプロバイダー**: AWS Bedrock（Claude 3.5 Sonnet）・OpenAI GPT-4o対応

## アーキテクチャ

### カスタムフック設計
```
EventStormingCanvas.tsx
├── useCanvasState      // ReactFlowステート管理
├── useDialogState      // ダイアログ表示管理
├── useLocalStorage     // データ永続化
├── useNodeOperations   // ノードCRUD操作
├── useApiOperations    // AI API呼び出し
├── useEventHandlers    // ReactFlowイベント処理
└── useClipboardOperations // コピーペースト機能
```

### 主要コンポーネント
- `EventStormingCanvas.tsx` - メインキャンバス（365行）
- `BaseNode.tsx` / `AggregateNode.tsx` - カスタムReactFlowノード
- `CanvasToolbar.tsx` - ツールバー・ノード追加UI
- `PropertiesDialog.tsx` - ノードプロパティ編集
- `ChatDialog.tsx` - AI連携チャット

### データフロー
```
LocalStorage ↔ useCanvasState ↔ ReactFlow ↔ AI Backend
     ↓              ↓              ↓
  永続化        状態管理        表示・操作
```

## 技術スタック

### Core
- **React 18**: UIライブラリ
- **TypeScript**: 型安全性
- **Vite**: 高速ビルドツール
- **ReactFlow 11.11.4**: フローチャート・ダイアグラム

### Development
- **ESLint**: コード品質・React hooksルール
- **PostCSS**: CSSプロセッサ
- **Hot Module Replacement**: 開発時リアルタイム更新

### State Management
- **React Hooks**: useState, useRef, useCallback
- **Custom Hooks**: ビジネスロジック分離
- **LocalStorage**: クライアントサイド永続化

## ディレクトリ構造

```
src/
├── components/         # Reactコンポーネント
│   ├── node/          # ReactFlowカスタムノード
│   ├── CanvasToolbar.tsx
│   ├── EventStormingCanvas.tsx
│   └── ...
├── hooks/             # カスタムフック
│   └── canvas/        # キャンバス関連フック
├── services/          # API・外部サービス
├── types/             # TypeScript型定義
├── utils/             # ユーティリティ関数
└── constants/         # 定数定義
```

## カスタマイズ

### 新しいノードタイプの追加
1. `types/nodeTypes.ts` にノード定義を追加
2. `components/node/` にカスタムノードコンポーネントを作成
3. `EventStormingCanvas.tsx` の `nodeTypes` にマッピングを追加

### AI プロンプトのカスタマイズ
バックエンドの `/backend/prompts/` ディレクトリでプロンプトを編集

詳細なアーキテクチャ・開発ガイドは `/CLAUDE.md` を参照してください。
