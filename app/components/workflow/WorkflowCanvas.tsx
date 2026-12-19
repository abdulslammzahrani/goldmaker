/**
 * WorkflowCanvas Component
 * Canvas الرئيسي مع React Flow
 */

import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion } from 'motion/react';
import { Trash2, Copy } from 'lucide-react';

import { WorkflowNode, WorkflowEdge, nodeRegistry } from './utils/nodeTypes';
import { generateNodeId } from './utils/workflowStorage';
import { getWorkflowHealthMonitor } from '../../services/workflow/WorkflowHealthMonitor';
import { StatusBadge } from './StatusBadge';
import { edgeTypes } from './edges/StatusEdge';

// Import all node components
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
import { GroupNode } from './nodes/GroupNode';

// Node types mapping - using 'as any' to avoid React Flow type constraints
// React Flow's strict typing doesn't easily allow custom node data types
const nodeTypes: Record<string, any> = {
  // Input nodes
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
  // Processing nodes
  normalizer: NormalizerNode,
  sentiment: SentimentNode,
  quantitative: QuantitativeNode,
  regime: RegimeNode,
  correlation: CorrelationNode,
  // AI nodes
  ai: AINode,
  decision: DecisionNode,
  prediction: PredictionNode,
  'multi-ai': MultiAINode,
  // Output nodes
  signalOutput: SignalOutputNode,
  alert: AlertNode,
  display: DisplayNode,
  'consensus-result': ConsensusResultNode,
  // Group node
  group: GroupNode,
};

interface WorkflowCanvasProps {
  initialNodes: WorkflowNode[];
  initialEdges: WorkflowEdge[];
  onNodesChange: (nodes: WorkflowNode[]) => void;
  onEdgesChange: (edges: WorkflowEdge[]) => void;
  onNodeSelect: (node: WorkflowNode | null) => void;
  selectedNodeId?: string;
  onSelectionChange?: (selectedNodes: WorkflowNode[]) => void;
  onNodeDoubleClick?: (node: WorkflowNode) => void;
}

function WorkflowCanvasInner({
  initialNodes,
  initialEdges,
  onNodesChange,
  onEdgesChange,
  onNodeSelect,
  selectedNodeId,
  onSelectionChange,
  onNodeDoubleClick,
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, getNodes, setNodes } = useReactFlow();

  const [nodes, setNodesState, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdgesState, onEdgesChangeInternal] = useEdgesState(initialEdges);
  const [nodeStatuses, setNodeStatuses] = useState<Map<string, any>>(new Map());
  
  // Flag to track external updates and prevent infinite loops
  const isExternalUpdate = useRef(false);
  
  const healthMonitor = getWorkflowHealthMonitor();

  // Create stable keys for comparison (based on node/edge IDs)
  const nodesKey = useMemo(() => initialNodes.map(n => n.id).sort().join(','), [initialNodes]);
  const edgesKey = useMemo(() => initialEdges.map(e => e.id).sort().join(','), [initialEdges]);

  // Sync internal state with external props when they change (e.g., after ungroup)
  useEffect(() => {
    isExternalUpdate.current = true;
    setNodesState(initialNodes);
    // Reset flag after a short delay to allow React to process the update
    const timer = setTimeout(() => { isExternalUpdate.current = false; }, 50);
    return () => clearTimeout(timer);
  }, [nodesKey, setNodesState, initialNodes]);

  useEffect(() => {
    isExternalUpdate.current = true;
    setEdgesState(initialEdges);
    // Reset flag after a short delay to allow React to process the update
    const timer = setTimeout(() => { isExternalUpdate.current = false; }, 50);
    return () => clearTimeout(timer);
  }, [edgesKey, setEdgesState, initialEdges]);

  // Subscribe to node status updates
  useEffect(() => {
    // Initialize health monitor when nodes/edges change
    if (nodes.length > 0 || edges.length > 0) {
      healthMonitor.initialize(nodes, edges);
      setNodeStatuses(healthMonitor.getAllNodeStatuses());
    }

    // Subscribe to updates
    const unsubscribe = healthMonitor.onNodeStatusUpdate((nodeId, status) => {
      setNodeStatuses(prev => {
        const newMap = new Map(prev);
        newMap.set(nodeId, status);
        return newMap;
      });
      
      // Force re-render of nodes to update status badges
      setNodesState(prev => [...prev]);
    });

    return () => {
      unsubscribe();
    };
  }, [nodes, edges, healthMonitor, setNodesState]);

  // Handle node changes
  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChangeInternal(changes);
      // Skip parent notification during external sync to prevent infinite loop
      if (!isExternalUpdate.current) {
        // Debounce the external callback
        setTimeout(() => {
          onNodesChange(getNodes() as WorkflowNode[]);
        }, 100);
      }
    },
    [onNodesChangeInternal, onNodesChange, getNodes]
  );

  // Handle edge connection
  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdge: WorkflowEdge = {
        ...connection,
        id: `e-${connection.source}-${connection.target}-${Date.now()}`,
        data: {
          sourcePort: connection.sourceHandle || 'result',
          targetPort: connection.targetHandle || 'data',
        },
      } as WorkflowEdge;

      setEdgesState((eds) => {
        const newEdges = addEdge(newEdge, eds);
        onEdgesChange(newEdges as WorkflowEdge[]);
        return newEdges;
      });
    },
    [setEdgesState, onEdgesChange]
  );

  // Handle drop
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type || !nodeRegistry[type]) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: WorkflowNode = {
        id: generateNodeId(),
        type,
        position,
        data: {
          type,
          config: { ...nodeRegistry[type].defaultData },
          status: 'idle',
        },
      };

      setNodesState((nds) => {
        const newNodes = [...nds, newNode];
        onNodesChange(newNodes as WorkflowNode[]);
        return newNodes;
      });
    },
    [screenToFlowPosition, setNodesState, onNodesChange]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle node click
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeSelect(node as WorkflowNode);
    },
    [onNodeSelect]
  );

  // Handle node double click
  const handleNodeDoubleClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeDoubleClick?.(node as WorkflowNode);
    },
    [onNodeDoubleClick]
  );

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  // Delete selected nodes
  const deleteSelectedNodes = useCallback(() => {
    setNodesState((nds) => {
      const newNodes = nds.filter((n) => !n.selected);
      onNodesChange(newNodes as WorkflowNode[]);
      return newNodes;
    });
    setEdgesState((eds) => {
      const selectedNodeIds = nodes.filter((n) => n.selected).map((n) => n.id);
      const newEdges = eds.filter(
        (e) => !selectedNodeIds.includes(e.source) && !selectedNodeIds.includes(e.target)
      );
      onEdgesChange(newEdges as WorkflowEdge[]);
      return newEdges;
    });
  }, [nodes, setNodesState, setEdgesState, onNodesChange, onEdgesChange]);

  // Duplicate selected nodes
  const duplicateSelectedNodes = useCallback(() => {
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;

    const newNodes = selectedNodes.map((node) => ({
      ...node,
      id: generateNodeId(),
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50,
      },
      selected: false,
      data: { ...node.data },
    }));

    setNodesState((nds) => {
      const updatedNodes = [...nds, ...newNodes];
      onNodesChange(updatedNodes as WorkflowNode[]);
      return updatedNodes;
    });
  }, [nodes, setNodesState, onNodesChange]);

  const hasSelectedNodes = nodes.some((n) => n.selected);
  const selectedNodes = nodes.filter((n) => n.selected);

  // Notify parent of selection changes
  useEffect(() => {
    onSelectionChange?.(selectedNodes as WorkflowNode[]);
  }, [selectedNodes.length, onSelectionChange]);

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChangeInternal}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={handleNodeDoubleClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        defaultEdgeOptions={{
          type: 'status', // Use our custom StatusEdge
        }}
        connectionLineStyle={{ stroke: '#7C4DFF', strokeWidth: 2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#27272a"
        />
        <Controls
          position="bottom-left"
          showInteractive={false}
          style={{
            background: '#18181b',
            border: '1px solid #3f3f46',
            borderRadius: '8px',
          }}
        />
        <MiniMap
          position="bottom-right"
          nodeColor={(node) => {
            const nodeType = nodeRegistry[node.data?.type as string];
            return nodeType?.color || '#71717a';
          }}
          maskColor="rgba(0, 0, 0, 0.8)"
          style={{
            background: '#18181b',
            border: '1px solid #3f3f46',
            borderRadius: '8px',
          }}
        />

        {/* Selection Actions */}
        {hasSelectedNodes && (
          <Panel position="top-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-lg p-2"
            >
              <button
                onClick={duplicateSelectedNodes}
                className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm text-white transition-colors"
              >
                <Copy className="w-4 h-4" />
                نسخ
              </button>
              <button
                onClick={deleteSelectedNodes}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#FF1744]/20 hover:bg-[#FF1744]/30 rounded-lg text-sm text-[#FF1744] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                حذف
              </button>
            </motion.div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

