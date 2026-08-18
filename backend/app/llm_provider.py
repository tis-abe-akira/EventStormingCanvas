import os
import logging
from typing import Optional
from langchain_aws import ChatBedrock
from langchain_openai import ChatOpenAI

class LLMProvider:
    """
    LLMプロバイダー管理クラス
    Bedrockをデフォルトとし、AWS認証情報がない場合はOpenAIにフォールバック
    """
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        
    def get_llm_instance(self, temperature: float = 0.05):
        """
        LLMインスタンスを取得
        
        Args:
            temperature: 生成の温度パラメータ
            
        Returns:
            LLMインスタンス（BedrockまたはOpenAI）
        """
        # まずBedrockを試行
        bedrock_llm = self._try_bedrock(temperature)
        if bedrock_llm:
            return bedrock_llm
            
        # フォールバックでOpenAI
        return self._get_openai_fallback(temperature)
    
    def _try_bedrock(self, temperature: float) -> Optional[ChatBedrock]:
        """
        Bedrockの初期化を試行
        
        Args:
            temperature: 生成の温度パラメータ
            
        Returns:
            ChatBedrockインスタンスまたはNone（失敗時）
        """
        try:
            # AWS認証情報の確認
            aws_access_key = os.getenv("AWS_ACCESS_KEY_ID")
            aws_secret_key = os.getenv("AWS_SECRET_ACCESS_KEY")
            aws_region = os.getenv("AWS_REGION", "ap-northeast-1")
            model_id = os.getenv("AWS_BEDROCK_MODEL", "anthropic.claude-3-5-sonnet-20241022-v2:0")
            
            if not aws_access_key or not aws_secret_key:
                self.logger.info("AWS認証情報が見つかりません。OpenAIにフォールバックします。")
                return None
                
            self.logger.info(f"Bedrock使用: {model_id} (リージョン: {aws_region})")
            
            # Converse APIを使用する（legacy Invoke APIのwith_structured_outputは
            # "claude-3"を含むモデルIDのみをサポートするハードコード判定があり、
            # Claude Sonnet 4系などの新しいモデルでValueErrorになるため）
            return ChatBedrock(
                model_id=model_id,
                region_name=aws_region,
                beta_use_converse_api=True,
                model_kwargs={
                    "temperature": temperature,
                    "max_tokens": 4000
                }
            )
            
        except Exception as e:
            self.logger.warning(f"Bedrock初期化に失敗: {str(e)}. OpenAIにフォールバックします。")
            return None
    
    def _get_openai_fallback(self, temperature: float) -> ChatOpenAI:
        """
        OpenAIフォールバックインスタンスを取得
        
        Args:
            temperature: 生成の温度パラメータ
            
        Returns:
            ChatOpenAIインスタンス
        """
        self.logger.info("OpenAI GPT-4oを使用します（フォールバック）")
        return ChatOpenAI(
            model="gpt-4o",
            temperature=temperature
        )

# シングルトンインスタンス
llm_provider = LLMProvider()
