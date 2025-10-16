// EventStormingで使用するノード種類の定義

export interface NodeTypeDefinition {
  type: string;
  name: string;
  color: string;
  description: string;
}

// EventStormingで使用する付箋の種類と色の定義
export const NODE_TYPES: NodeTypeDefinition[] = [
  { 
    type: 'event', 
    name: 'Domain Event', 
    color: '#ffcc99', 
    description: 'ドメインイベント（オレンジ）' 
  },
  { 
    type: 'command', 
    name: 'Command', 
    color: '#99ccff', 
    description: 'コマンド（水色）' 
  },
  { 
    type: 'actor', 
    name: 'Actor', 
    color: '#ffff99', 
    description: 'アクター（黄色）' 
  },
  { 
    type: 'aggregate', 
    name: 'Aggregate', 
    color: '#ffb3e6', 
    description: 'アグリゲート（ピンク）' 
  },
  { 
    type: 'readModel', 
    name: 'Read Model', 
    color: '#b3ffcc', 
    description: 'リードモデル（緑色）' 
  },
  { 
    type: 'externalSystem', 
    name: 'External System', 
    color: '#b39ddb', 
    description: '外部システム（紫色）' 
  },
  { 
    type: 'policy', 
    name: 'Policy', 
    color: '#cccccc', 
    description: 'ポリシー（薄い青色/灰色）' 
  },
  { 
    type: 'hotspot', 
    name: 'Hotspot/Issue', 
    color: '#ff6666', 
    description: 'ホットスポット/課題（赤色）' 
  }
];

// ノード種類をタイプで検索するヘルパー関数
export const getNodeTypeDefinition = (type: string): NodeTypeDefinition | undefined => {
  return NODE_TYPES.find(nodeType => nodeType.type === type);
};

// ノード種類の色を取得するヘルパー関数
export const getNodeTypeColor = (type: string): string => {
  const nodeTypeDef = getNodeTypeDefinition(type);
  return nodeTypeDef ? nodeTypeDef.color : '#fffffc'; // デフォルト色
};

// ノード種類の名前を取得するヘルパー関数
export const getNodeTypeName = (type: string): string => {
  const nodeTypeDef = getNodeTypeDefinition(type);
  return nodeTypeDef ? nodeTypeDef.name : 'Unknown';
};
