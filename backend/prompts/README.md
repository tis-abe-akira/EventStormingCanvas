# EventStormingCanvasAI プロンプト管理

このディレクトリには、EventStormingCanvasAIで使用されるAIプロンプトファイルが格納されています。

## 📁 ファイル構成

### `event_storming_system_prompt.txt`
- **用途**: EventStorming要素（Event, Command, Policy, Actor）の生成
- **API**: `/api/generate-nodes-ai`
- **特徴**: 
  - 言葉遊び排除の厳格なルール
  - 具体的制約・数値の抽出重視
  - 座標重複回避の配置ルール

### `artifacts_generation_system_prompt.txt`
- **用途**: ユースケース仕様書とデータモデルの生成
- **API**: `/api/generate-artifacts`
- **特徴**:
  - ReactFlowキャンバスデータの解析
  - Markdown形式のユースケース仕様書
  - Mermaid形式のデータモデル

## 🔧 プロンプト編集方法

### 1. ファイル直接編集
```bash
# EventStorming生成プロンプトを編集
vim backend/prompts/event_storming_system_prompt.txt

# 成果物生成プロンプトを編集
vim backend/prompts/artifacts_generation_system_prompt.txt
```

### 2. プロンプト再読み込み
編集後、サーバーを再起動せずにプロンプトを反映：

```bash
# 開発時用API（サーバー起動中に実行）
curl -X POST http://localhost:8000/api/reload-prompts
```

## 🎯 プロンプト改善のポイント

### EventStorming生成プロンプト
- **具体的制約の抽出**: 時間制限、数量制限、条件、閾値
- **言葉遊び排除**: 単純な言い換えの防止
- **座標配置**: Policy(y=50), Command(y=100), Event(y=150), Actor(y=200)
- **価値判断**: システム自動処理に意味のある要素のみ生成

### 成果物生成プロンプト
- **時系列理解**: X座標による時系列配置の解釈
- **代替フロー**: Y座標による標準/例外シナリオの区別
- **Aggregate対応**: 集約単位での成果物分割

## 🚀 プロンプト最適化のワークフロー

1. **問題特定**: 生成結果の問題点を分析
2. **プロンプト編集**: 該当ファイルを直接編集
3. **再読み込み**: `/api/reload-prompts` で反映
4. **テスト**: 実際の要件で生成テスト
5. **反復改善**: 結果を見て更なる改善

## 📝 プロンプト設計原則

### EventStorming専門性
- EventStormingの本質的価値を理解
- 業務分析の観点からの要素抽出
- システム設計に活用できる情報の生成

### 具体性重視
- 抽象的な表現を避ける
- 数値・条件・制約を明確に抽出
- 実装可能な業務ルールの定義

### メンテナンス性
- プロンプトの構造化
- コメントによる意図の明確化
- 段階的な改善の記録

このプロンプト管理システムにより、AIの生成品質を継続的に改善できます。
