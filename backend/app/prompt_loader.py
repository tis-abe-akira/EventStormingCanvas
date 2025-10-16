import os
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

class PromptLoader:
    """プロンプトファイルを読み込むユーティリティクラス"""
    
    def __init__(self):
        # プロンプトディレクトリのパスを取得
        self.prompt_dir = Path(__file__).parent.parent / "prompts"
        self._prompts = {}
        self._load_all_prompts()
    
    def _load_all_prompts(self):
        """起動時に全プロンプトを読み込む"""
        try:
            # EventStorming生成用プロンプト
            event_storming_path = self.prompt_dir / "event_storming_system_prompt.txt"
            if event_storming_path.exists():
                with open(event_storming_path, 'r', encoding='utf-8') as f:
                    self._prompts['event_storming'] = f.read().strip()
                logger.info("EventStorming生成プロンプトを読み込みました")
            else:
                logger.warning(f"EventStorming生成プロンプトファイルが見つかりません: {event_storming_path}")
            
            # 成果物生成用プロンプト
            artifacts_path = self.prompt_dir / "artifacts_generation_system_prompt.txt"
            if artifacts_path.exists():
                with open(artifacts_path, 'r', encoding='utf-8') as f:
                    self._prompts['artifacts'] = f.read().strip()
                logger.info("成果物生成プロンプトを読み込みました")
            else:
                logger.warning(f"成果物生成プロンプトファイルが見つかりません: {artifacts_path}")
                
        except Exception as e:
            logger.error(f"プロンプト読み込み中にエラーが発生: {str(e)}")
    
    def get_event_storming_prompt(self) -> str:
        """EventStorming生成用プロンプトを取得"""
        return self._prompts.get('event_storming', '')
    
    def get_artifacts_prompt(self) -> str:
        """成果物生成用プロンプトを取得"""
        return self._prompts.get('artifacts', '')
    
    def reload_prompts(self):
        """プロンプトを再読み込み（開発時用）"""
        logger.info("プロンプトを再読み込みします")
        self._prompts.clear()
        self._load_all_prompts()
    
    def list_available_prompts(self) -> list:
        """利用可能なプロンプト一覧を取得"""
        return list(self._prompts.keys())

# グローバルインスタンス
prompt_loader = PromptLoader()
