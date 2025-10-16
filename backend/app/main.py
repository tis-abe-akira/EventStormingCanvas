from typing import Literal, Optional, List, Dict, Any, Union
from dotenv import load_dotenv
import os
import logging
import traceback
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field
import asyncio

# プロンプトローダーとLLMプロバイダーをインポート
from .prompt_loader import prompt_loader
from .llm_provider import llm_provider

# ロギングの設定
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

load_dotenv()

app = FastAPI()

# CORS設定（フロントエンドとローカルで統合するため）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/generate-nodes")
async def generate_nodes(request: Request):
    # 固定のJSONを返す
    return JSONResponse(
        content={
            "nodes": [
                {
                    "id": "event-1",
                    "type": "event",
                    "position": {"x": 157.9232019525022, "y": 158.84261785651017},
                    "data": {
                        "id": "event-1",
                        "text": "(MOCK)ユーザーが登録された",
                        "size": {"width": 200, "height": 100},
                        "color": "#ffcc99",
                        "x": 100,
                        "y": 100,
                        "width": 200,
                        "height": 100,
                    },
                    "width": 202,
                    "height": 102,
                    "selected": False,
                    "positionAbsolute": {
                        "x": 157.9232019525022,
                        "y": 158.84261785651017,
                    },
                    "dragging": False,
                },
                {
                    "id": "event-2",
                    "type": "event",
                    "position": {"x": 957.1660378288312, "y": 95.40292047996016},
                    "data": {
                        "id": "event-2",
                        "text": "(MOCK)プロフィールが更新された",
                        "size": {"width": 200, "height": 100},
                        "color": "#ffff99",
                        "x": 400,
                        "y": 100,
                        "width": 200,
                        "height": 100,
                    },
                    "width": 202,
                    "height": 102,
                    "selected": False,
                    "positionAbsolute": {
                        "x": 957.1660378288312,
                        "y": 95.40292047996016,
                    },
                    "dragging": False,
                },
                {
                    "id": "event-3",
                    "type": "event",
                    "position": {"x": 657.7068684156333, "y": 100.91941590400802},
                    "data": {
                        "id": "event-3",
                        "text": "(MOCK)メールアドレスが認証された",
                        "size": {"width": 200, "height": 100},
                        "color": "#99ccff",
                        "x": 700,
                        "y": 100,
                        "width": 200,
                        "height": 100,
                    },
                    "width": 202,
                    "height": 102,
                    "selected": False,
                    "positionAbsolute": {
                        "x": 657.7068684156333,
                        "y": 100.91941590400802,
                    },
                    "dragging": False,
                },
                {
                    "id": "event-4",
                    "type": "event",
                    "position": {"x": 660.2690939469459, "y": 227.78827031410074},
                    "data": {
                        "id": "event-4",
                        "text": "(MOCK)メールアドレス認証が失敗した",
                        "size": {"width": 200, "height": 100},
                        "color": "#ff80ff",
                        "x": 352.6159356536922,
                        "y": 186.04990074716025,
                        "width": 200,
                        "height": 100,
                    },
                    "width": 202,
                    "height": 102,
                    "selected": False,
                    "positionAbsolute": {
                        "x": 660.2690939469459,
                        "y": 227.78827031410074,
                    },
                    "dragging": False,
                },
                {
                    "id": "event-5",
                    "type": "event",
                    "position": {"x": 413.4848291163915, "y": 237.2725838650759},
                    "data": {
                        "id": "event-5",
                        "text": "(MOCK)ユーザーが規約に同意した",
                        "size": {"width": 200, "height": 100},
                        "color": "#ffcc99",
                        "x": 240.6346391628928,
                        "y": 168.31639106447795,
                        "width": 200,
                        "height": 100,
                    },
                    "width": 202,
                    "height": 102,
                    "selected": False,
                    "positionAbsolute": {
                        "x": 413.4848291163915,
                        "y": 237.2725838650759,
                    },
                    "dragging": False,
                },
            ],
            "edges": [
                {
                    "type": "default",
                    "source": "event-1",
                    "sourceHandle": "out",
                    "target": "event-5",
                    "targetHandle": "in",
                    "id": "reactflow__edge-event-1out-event-5in",
                    "selected": False,
                }
            ],
        }
    )


# /api/generate-nodes-ai を main.py に統合
class GenerateNodesRequest(BaseModel):
    prompt: str

# 位置情報を表現するPydanticモデル
class Position(BaseModel):
    """
    EventStorming Canvas上の要素の座標
    """
    x: float = Field(..., description="X座標")
    y: float = Field(..., description="Y座標")

    class Config:
        json_schema_extra = {
            "example": {
                "x": 100.0,
                "y": 50.0
            }
        }

# EventStormingの各要素の基底クラス
class EventStormingElement(BaseModel):
    id: str = Field(..., description="要素のユニークな識別子")
    name: str = Field(..., description="要素の名前")
    description: Optional[str] = Field(None, description="要素の詳細説明")
    position: Position = Field(..., description="要素の位置情報")

# Domain Event（過去形で表現）
class DomainEvent(EventStormingElement):
    type: Literal["event"] = Field("event", description="要素タイプ：event")
    name: str = Field(..., description="業務イベントの名前（必ず過去形）")
    triggered_by_command_id: Optional[str] = Field(None, description="このイベントを引き起こしたコマンドのID")
    triggers_policy_ids: Optional[List[str]] = Field(None, description="このイベントがトリガーするポリシーのIDリスト")

# Command（ポリシーによって発生する意味のあるもののみ）
class Command(EventStormingElement):
    type: Literal["command"] = Field("command", description="要素タイプ：command")
    name: str = Field(..., description="コマンドの名前（動詞形）")
    triggered_by_policy_id: str = Field(..., description="このコマンドを発生させるポリシーのID")
    results_in_event_id: str = Field(..., description="このコマンドの結果として発生するイベントのID")

# Policy（意味のある業務ルール・判断のみ）
class Policy(EventStormingElement):
    type: Literal["policy"] = Field("policy", description="要素タイプ：policy")
    name: str = Field(..., description="ポリシーの名前（業務ルール）")
    triggered_by_event_id: str = Field(..., description="このポリシーをトリガーするイベントのID")
    triggers_command_id: str = Field(..., description="このポリシーが発生させるコマンドのID")
    business_rule: str = Field(..., description="具体的な業務ルールの説明")

# Actor（特筆すべきもののみ、自明なものは左上に配置）
class Actor(EventStormingElement):
    type: Literal["actor"] = Field("actor", description="要素タイプ：actor")
    name: str = Field(..., description="アクターの名前")
    is_primary: bool = Field(False, description="主要アクター（左上配置）かどうか")
    related_event_ids: Optional[List[str]] = Field(None, description="関連するイベントのIDリスト")
    special_role: Optional[str] = Field(None, description="特別な役割（特筆すべき理由）")

# 統合レスポンスモデル
class EventStormingCanvas(BaseModel):
    events: List[DomainEvent] = Field(..., description="業務イベントのリスト")
    commands: List[Command] = Field(default=[], description="意味のあるコマンドのリスト")
    policies: List[Policy] = Field(default=[], description="意味のある業務ポリシーのリスト")
    actors: List[Actor] = Field(default=[], description="特筆すべきアクターのリスト")

    class Config:
        json_schema_extra = {
            "example": {
                "events": [
                    {
                        "id": "event-1",
                        "type": "event",
                        "name": "ユーザーが登録された",
                        "position": {"x": 300.0, "y": 150.0},
                        "triggered_by_command_id": "command-1"
                    }
                ],
                "commands": [
                    {
                        "id": "command-1",
                        "type": "command",
                        "name": "ユーザー登録を実行",
                        "position": {"x": 200.0, "y": 100.0},
                        "triggered_by_policy_id": "policy-1",
                        "results_in_event_id": "event-1"
                    }
                ],
                "policies": [
                    {
                        "id": "policy-1",
                        "type": "policy",
                        "name": "新規登録許可判定",
                        "position": {"x": 100.0, "y": 50.0},
                        "triggered_by_event_id": "event-0",
                        "triggers_command_id": "command-1",
                        "business_rule": "メールアドレスが未登録の場合のみ新規登録を許可"
                    }
                ],
                "actors": [
                    {
                        "id": "actor-1",
                        "type": "actor",
                        "name": "管理者",
                        "position": {"x": 150.0, "y": 200.0},
                        "is_primary": False,
                        "special_role": "承認権限を持つ特別なアクター"
                    }
                ]
            }
        }

# 成果物生成のリクエストモデル
class GenerateArtifactsRequest(BaseModel):
    canvasData: Dict[str, Any] = Field(..., description="キャンバスデータ（ノードとエッジの情報）")

# 成果物生成のレスポンスモデル
class GenerateArtifactsResponse(BaseModel):
    useCaseSpec: str = Field(..., description="ユースケース仕様書（Markdown形式）")
    dataModel: str = Field(..., description="データモデル（Mermaid形式）")

@app.post("/api/generate-artifacts", response_model=GenerateArtifactsResponse)
async def generate_artifacts(body: GenerateArtifactsRequest):
    logger.info("成果物生成APIが呼び出されました")
    try:
        canvas_data = body.canvasData
        logger.info(f"キャンバスデータを受信: {len(str(canvas_data))}文字")
        
        # プロンプトローダーから成果物生成用プロンプトを取得
        system_prompt = prompt_loader.get_artifacts_prompt()
        if not system_prompt:
            logger.error("成果物生成用プロンプトが読み込まれていません")
            return JSONResponse(
                content={"error": "成果物生成用プロンプトが読み込まれていません"}, 
                status_code=500
            )
    
        # キャンバスデータをJSON文字列に変換
        import json
        canvas_data_str = json.dumps(canvas_data)
        logger.info("キャンバスデータをJSON文字列に変換しました")
        
        logger.info("LLMの初期化")
        llm = llm_provider.get_llm_instance(temperature=0.2)
        
        logger.info("ユースケース仕様書生成タスクの開始")
        usecase_result = await llm.ainvoke([
            {"role": "system", "content": system_prompt},
            {"role": "human", "content": "仕様メモ: " + canvas_data_str + "\n\nこの仕様メモからユースケース仕様書を作成してください。"}
        ])
        logger.info("ユースケース仕様書生成完了")
        
        logger.info("データモデル生成タスクの開始")
        datamodel_result = await llm.ainvoke([
            {"role": "system", "content": system_prompt},
            {"role": "human", "content": "仕様メモ: " + canvas_data_str + "\n\nこの仕様メモからデータモデルをMermaid形式で作成してください。"}
        ])
        logger.info("データモデル生成完了")
        
        response = GenerateArtifactsResponse(
            useCaseSpec=usecase_result.content,
            dataModel=datamodel_result.content
        )
        logger.info("成果物生成API処理完了")
        return response
    except Exception as e:
        logger.error(f"成果物生成中にエラーが発生: {str(e)}")
        logger.error(traceback.format_exc())
        return JSONResponse(
            content={
                "error": str(e),
                "traceback": traceback.format_exc()
            }, 
            status_code=500
        )

@app.post("/api/generate-nodes-ai", response_model=EventStormingCanvas)
async def generate_nodes_ai(body: GenerateNodesRequest):
    user_prompt = body.prompt

    # プロンプトローダーからEventStorming生成用プロンプトを取得
    system_prompt = prompt_loader.get_event_storming_prompt()
    if not system_prompt:
        logger.error("EventStorming生成用プロンプトが読み込まれていません")
        return JSONResponse(
            content={"error": "EventStorming生成用プロンプトが読み込まれていません"}, 
            status_code=500
        )

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            ("human", "要件: {user_input}"),
        ]
    )
    llm = llm_provider.get_llm_instance(temperature=0.05)
    chain = prompt | llm.with_structured_output(EventStormingCanvas, method="function_calling")

    try:
        # AIからのレスポンス (EventStormingCanvas オブジェクト)
        ai_response_object = chain.invoke({"user_input": user_prompt})
        
        # EventStormingCanvas オブジェクトを辞書に変換してそのまま返す
        return JSONResponse(content=ai_response_object.model_dump())
    except Exception as e:
        logger.error(f"AI生成中にエラーが発生: {str(e)}")
        logger.error(traceback.format_exc())
        return JSONResponse(content={"error": str(e)}, status_code=500)

# プロンプト再読み込み用エンドポイント（開発時用）
@app.post("/api/reload-prompts")
async def reload_prompts():
    """プロンプトを再読み込みする（開発時用）"""
    try:
        prompt_loader.reload_prompts()
        available_prompts = prompt_loader.list_available_prompts()
        logger.info(f"プロンプト再読み込み完了: {available_prompts}")
        return JSONResponse(content={
            "message": "プロンプトを再読み込みしました",
            "available_prompts": available_prompts
        })
    except Exception as e:
        logger.error(f"プロンプト再読み込み中にエラーが発生: {str(e)}")
        return JSONResponse(
            content={"error": str(e)}, 
            status_code=500
        )
