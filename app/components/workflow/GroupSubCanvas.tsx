/**
 * GroupSubCanvas Component
 * Canvas فرعي لعرض محتوى المجموعة وتعديله
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
} from '@xyflow/react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Save,
  X,
  Layers,
} from 'lucide-react';
import { WorkflowNode, WorkflowEdge, GroupNodeData, nodeRegistry } from './utils/nodeTypes';
import { updateGroupChildren } from './utils/grouping';

// Import all node types
import { PriceDataNode } from './nodes/inputs/PriceDataNode';
import { NewsInputNode } from './nodes/inputs/NewsInputNode';
import { TechnicalInputNode } from './nodes/inputs/TechnicalInputNode';
import { MacroDataNode } from './nodes/inputs/MacroDataNode';
import { APIInputNode } from './nodes/inputs/APIInputNode';
import { TwitterInputNode } from './nodes/inputs/TwitterInputNode';
import { TradingEconomicsNode } from './nodes/inputs/TradingEconomicsNode';
import { BinanceInputNode } from './nodes/inputs/BinanceInputNode';
import { YahooFinanceNode } from './nodes/inputs/YahooFinanceNode';
import { MiningStocksNode } from './nodes/inputs/MiningStocksNode';
import { WorldGoldCouncilNode } from './nodes/inputs/WorldGoldCouncilNode';
import { NormalizerNode } from './nodes/processing/NormalizerNode';
import { SentimentNode } from './nodes/processing/SentimentNode';
import { QuantitativeNode } from './nodes/processing/QuantitativeNode';
import { RegimeNode } from './nodes/processing/RegimeNode';
import { CorrelationNode } from './nodes/processing/CorrelationNode';
import { AINode } from './nodes/ai/AINode';
import { DecisionNode } from './nodes/ai/DecisionNode';
import { PredictionNode } from './nodes/ai/PredictionNode';
import { MultiAINode } from './nodes/ai/MultiAINode';
import { ConsensusResultNode } from './nodes/ai/ConsensusResultNode';
import { SignalOutputNode } from './nodes/outputs/SignalOutputNode';
import { AlertNode } from './nodes/outputs/AlertNode';
import { DisplayNode } from './nodes/outputs/DisplayNode';

// Node types for ReactFlow
const nodeTypes: Record<string, any> = {
  priceData: PriceDataNode,
  newsInput: NewsInputNode,
  technicalInput: TechnicalInputNode,
  macroData: MacroDataNode,
  apiInput: APIInputNode,
  twitterInput: TwitterInputNode,
  tradingEconomics: TradingEconomicsNode,
  binanceInput: BinanceInputNode,
  yahooFinance: YahooFinanceNode,
  miningStocks: MiningStocksNode,
  worldGoldCouncil: WorldGoldCouncilNode,
  normalizer: NormalizerNode,
  sentiment: SentimentNode,
  quantitative: QuantitativeNode,
  regime: RegimeNode,
  correlation: CorrelationNode,
  ai: AINode,
  decision: DecisionNode,
  prediction: PredictionNode,
  'multi-ai': MultiAINode,
  signalOutput: SignalOutputNode,
  alert: AlertNode,
  display: DisplayNode,
  'consensus-result': ConsensusResultNode,
};

interface GroupSubCanvasProps {
  groupNode: WorkflowNode;
  onClose: () => void;
  onSave: (updatedGroup: WorkflowNode) => void;
}

function GroupSubCanvasInner({
  groupNode,
  onClose,
  onSave,
}: GroupSubCanvasProps) {
  const groupData = groupNode.data as GroupNodeData;
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  
  // Initialize with child nodes and edges
  const [nodes, setNodes, onNodesChange] = useNodesState(
    (groupData.childNodes || []).map(n => ({
      ...n,
      type: n.data?.type || n.type,
    }))
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(groupData.childEdges || []);
  const [hasChanges, setHasChanges] = useState(false);

  // Track changes
  useEffect(() => {
    setHasChanges(true);
  }, [nodes, edges]);

  // Handle connection
  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({
      ...params,
      id: `e-${params.source}-${params.target}-${Date.now()}`,
    }, eds));
  }, [setEdges]);

  // Save changes
  const handleSave = useCallback(() => {
    const updatedGroup = updateGroupChildren(
      groupNode,
      nodes as WorkflowNode[],
      edges as WorkflowEdge[]
    );
    onSave(updatedGroup);
    setHasChanges(false);
  }, [groupNode, nodes, edges, onSave]);

  // Close with confirmation if unsaved
  const handleClose = useCallback(() => {
    if (hasChanges) {
      if (confirm('لديك تغييرات غير محفوظة. هل تريد الإغلاق بدون حفظ؟')) {
        onClose();
      }
    } else {
      onClose();
    }
  }, [hasChanges, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-zinc-950 z-50 flex flex-col"
    >
      {/* Header */}
      <div 
        className="h-14 border-b border-zinc-800 px-4 flex items-center justify-between"
        style={{ backgroundColor: `${groupData.color || '#9C27B0'}15` }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={handleClose}
            className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span className="text-sm">العودة</span>
          </button>
          
          <div className="flex items-center gap-2">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: groupData.color || '#9C27B0' }}
            >
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold">{groupData.name || 'مجموعة'}</h2>
              <p className="text-xs text-zinc-400">{nodes.length} عقد داخلية</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-amber-400 px-2 py-1 bg-amber-500/10 rounded">
              تغييرات غير محفوظة
            </span>
          )}
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-white transition-colors"
          >
            <Save className="w-4 h-4" />
            <span className="text-sm">حفظ</span>
          </button>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div ref={reactFlowWrapper} className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          snapToGrid
          snapGrid={[15, 15]}
          minZoom={0.3}
          maxZoom={2}
        >
          <Background color="#444" gap={20} />
          <Controls position="bottom-left" />
          <MiniMap 
            position="bottom-right"
            nodeColor={(n) => {
              const nodeDef = nodeRegistry[n.data?.type as string];
              return nodeDef?.color || '#666';
            }}
            maskColor="rgba(0,0,0,0.8)"
            className="!bg-zinc-900 !border-zinc-700"
          />
        </ReactFlow>
      </div>

      {/* Footer info */}
      <div className="h-10 border-t border-zinc-800 px-4 flex items-center justify-between bg-zinc-900">
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>العقد: {nodes.length}</span>
          <span>الاتصالات: {edges.length}</span>
        </div>
        <div className="text-xs text-zinc-600">
          انقر مرتين على المساحة الفارغة لإضافة عقدة جديدة
        </div>
      </div>
    </motion.div>
  );
}

export function GroupSubCanvas(props: GroupSubCanvasProps) {
  return (
    <ReactFlowProvider>
      <GroupSubCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

export default GroupSubCanvas;








