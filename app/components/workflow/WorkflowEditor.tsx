/**
 * WorkflowEditor Component
 * المحرر الرئيسي للـ Workflow
 */

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  Brain,
  FolderOpen,
  X,
  Trash2,
  Download,
  Upload,
  FileJson,
} from 'lucide-react';
import { useReactFlow } from '@xyflow/react';

import { WorkflowCanvas } from './WorkflowCanvas';
import { WorkflowStatusPanel } from './WorkflowStatusPanel';
import { WorkflowToolbar } from './WorkflowToolbar';
import { WorkflowSidebar } from './WorkflowSidebar';
import { GroupSubCanvas } from './GroupSubCanvas';
import { SingleNodeExecutionPanel } from './SingleNodeExecutionPanel';
import { NodeConfigPanel } from './panels/NodeConfigPanel';
import { AIPromptEditor } from './panels/AIPromptEditor';
import { WorkflowNode, WorkflowEdge, Workflow, nodeRegistry } from './utils/nodeTypes';
import { ParameterTuningPanel } from '../optimization/ParameterTuningPanel';
import { ABTestDashboard } from '../optimization/ABTestDashboard';
import { APIManagementPanel } from './panels/api/APIManagementPanel';
import {
  saveWorkflow,
  getAllWorkflows,
  getWorkflow,
  deleteWorkflow,
  createDefaultWorkflow,
  getCurrentWorkflow,
  setCurrentWorkflow,
  exportWorkflow,
  importWorkflow,
  generateNodeId,
} from './utils/workflowStorage';
import { createGroup, ungroupNode, isGroupNode, addNodeToGroup } from './utils/grouping';
import {
  executeWorkflow,
  executeSingleNode,
  ExecutionContext,
  NodeResult,
} from './utils/workflowExecutor';
import { useNews } from '../../contexts/NewsContext';

export function WorkflowEditor() {
  const [isStatusPanelOpen, setIsStatusPanelOpen] = useState(false);
  // State
  const [workflow, setWorkflow] = useState<Workflow>(() => {
    return getCurrentWorkflow() || createDefaultWorkflow();
  });
  const [nodes, setNodes] = useState<WorkflowNode[]>(workflow.nodes);
  const [edges, setEdges] = useState<WorkflowEdge[]>(workflow.edges);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showAIPromptEditor, setShowAIPromptEditor] = useState(false);
  const [aiPromptNodeId, setAIPromptNodeId] = useState<string>('');
  const [showParameterPanel, setShowParameterPanel] = useState(false);
  const [showABTestDashboard, setShowABTestDashboard] = useState(false);
  const [showAPIHub, setShowAPIHub] = useState(false);
  
  // Single node execution state
  const [executionSteps, setExecutionSteps] = useState<Array<{
    nodeId: string;
    nodeName: string;
    status: 'pending' | 'running' | 'completed' | 'error';
    executionTime?: number;
    error?: string;
    result?: any;
  }>>([]);
  const [showExecutionPanel, setShowExecutionPanel] = useState(false);
  const [executionTotalTime, setExecutionTotalTime] = useState<number | undefined>();
  
  // Grouping state
  const [selectedNodesForGroup, setSelectedNodesForGroup] = useState<WorkflowNode[]>([]);
  const [openedGroup, setOpenedGroup] = useState<WorkflowNode | null>(null);

  // History for undo/redo
  const [history, setHistory] = useState<{ nodes: WorkflowNode[]; edges: WorkflowEdge[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get news from context
  const { news } = useNews();

  // Handle nodes change
  const handleNodesChange = useCallback((newNodes: WorkflowNode[]) => {
    setNodes(newNodes);
    // Save to history
    setHistory((prev) => [...prev.slice(0, historyIndex + 1), { nodes: newNodes, edges }]);
    setHistoryIndex((prev) => prev + 1);
  }, [edges, historyIndex]);

  // Handle edges change
  const handleEdgesChange = useCallback((newEdges: WorkflowEdge[]) => {
    setEdges(newEdges);
  }, []);

  // Handle node select
  const handleNodeSelect = useCallback((node: WorkflowNode | null) => {
    setSelectedNode(node);
  }, []);

  // Handle drag start
  const handleDragStart = useCallback((event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  // Run workflow
  const handleRun = useCallback(async () => {
    setIsRunning(true);
    toast.info('جاري تشغيل الـ Workflow...');

    const context: ExecutionContext = {
      currentPrice: 2687 + Math.random() * 20,
      news: news.slice(0, 10),
      technicalIndicators: {
        rsi: 50 + Math.random() * 30 - 15,
        macd: { macd: Math.random() * 2 - 1, signal: 0, histogram: 0 },
        sma: { sma20: 2680, sma50: 2670, sma200: 2600 },
        ema: { ema12: 2685, ema26: 2680 },
        bollingerBands: { upper: 2720, middle: 2680, lower: 2640 },
        supportResistance: { support: [2650, 2600], resistance: [2700, 2750] },
        candlePatterns: [],
        trend: 'bullish',
      },
      macroData: {
        vix: 18 + Math.random() * 10,
        dxy: 104,
      },
    };

    try {
      const result = await executeWorkflow(
        { ...workflow, nodes, edges },
        context,
        (nodeId: string, nodeResult: NodeResult) => {
          // Update node status in real-time
          setNodes((prev) =>
            prev.map((n) =>
              n.id === nodeId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      status: nodeResult.status,
                      result: nodeResult.result,
                      error: nodeResult.error,
                    },
                  }
                : n
            )
          );
        }
      );

      if (result.success) {
        toast.success(`اكتمل التنفيذ في ${result.totalExecutionTime}ms`);
      } else {
        toast.error(`فشل التنفيذ: ${result.errors.join(', ')}`);
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء التنفيذ');
    }

    setIsRunning(false);
  }, [workflow, nodes, edges, news]);

  // Stop workflow
  const handleStop = useCallback(() => {
    setIsRunning(false);
    toast.info('تم إيقاف التنفيذ');
  }, []);

  // Save workflow
  const handleSave = useCallback(() => {
    const updatedWorkflow: Workflow = {
      ...workflow,
      nodes,
      edges,
      updatedAt: new Date(),
    };
    saveWorkflow(updatedWorkflow);
    setCurrentWorkflow(updatedWorkflow);
    setWorkflow(updatedWorkflow);
    toast.success('تم حفظ الـ Workflow');
  }, [workflow, nodes, edges]);

  // Load workflow
  const handleLoad = useCallback(() => {
    setShowLoadModal(true);
  }, []);

  // Select workflow to load
  const handleSelectWorkflow = useCallback((id: string) => {
    const loaded = getWorkflow(id);
    if (loaded) {
      setWorkflow(loaded);
      setNodes(loaded.nodes);
      setEdges(loaded.edges);
      setCurrentWorkflow(loaded);
      setShowLoadModal(false);
      toast.success('تم تحميل الـ Workflow');
    }
  }, []);

  // Export workflow
  const handleExport = useCallback(() => {
    const json = exportWorkflow({ ...workflow, nodes, edges, updatedAt: new Date() });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.name.replace(/\s/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('تم تصدير الـ Workflow');
  }, [workflow, nodes, edges]);

  // Import workflow
  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const imported = importWorkflow(content);
      if (imported) {
        setWorkflow(imported);
        setNodes(imported.nodes);
        setEdges(imported.edges);
        saveWorkflow(imported);
        setCurrentWorkflow(imported);
        toast.success('تم استيراد الـ Workflow');
      } else {
        toast.error('ملف غير صالح');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, []);

  // Undo/Redo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setNodes(prev.nodes);
      setEdges(prev.edges);
      setHistoryIndex((i) => i - 1);
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setNodes(next.nodes);
      setEdges(next.edges);
      setHistoryIndex((i) => i + 1);
    }
  }, [history, historyIndex]);

  // Zoom controls (will be handled by React Flow)
  const handleZoomIn = useCallback(() => {
    // Handled by React Flow Controls
  }, []);

  const handleZoomOut = useCallback(() => {
    // Handled by React Flow Controls
  }, []);

  const handleFitView = useCallback(() => {
    // Handled by React Flow Controls
  }, []);

  // Reset workflow
  const handleReset = useCallback(() => {
    const defaultWf = createDefaultWorkflow();
    setWorkflow(defaultWf);
    setNodes(defaultWf.nodes);
    setEdges(defaultWf.edges);
    setSelectedNode(null);
    toast.info('تم إعادة تعيين الـ Workflow');
  }, []);

  // Delete node
  const handleDeleteNode = useCallback((nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
    setSelectedNode(null);
  }, []);

  // Duplicate node
  const handleDuplicateNode = useCallback((nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const newNode: WorkflowNode = {
      ...node,
      id: generateNodeId(),
      position: { x: node.position.x + 50, y: node.position.y + 50 },
      data: { ...node.data, status: 'idle', result: undefined, error: undefined },
    };
    setNodes((prev) => [...prev, newNode]);
  }, [nodes]);

  // Handle selection change from canvas
  const handleSelectionChange = useCallback((selected: WorkflowNode[]) => {
    setSelectedNodesForGroup(selected);
  }, []);

  // Group selected nodes
  const handleGroup = useCallback(() => {
    if (selectedNodesForGroup.length < 2) {
      toast.error('يجب تحديد عقدتين على الأقل للتجميع');
      return;
    }

    const { groupNode, internalEdges, updatedExternalEdges } = createGroup(
      selectedNodesForGroup,
      edges,
      'مجموعة جديدة',
      '#9C27B0'
    );

    // Remove selected nodes from the canvas
    const selectedIds = new Set(selectedNodesForGroup.map(n => n.id));
    setNodes(prev => {
      const filtered = prev.filter(n => !selectedIds.has(n.id));
      return [...filtered, groupNode];
    });

    // Update edges - remove internal edges and update external edges to point to group
    setEdges(prev => {
      const remaining = prev.filter(e => {
        const sourceIn = selectedIds.has(e.source);
        const targetIn = selectedIds.has(e.target);
        // Keep edges that don't involve selected nodes at all
        // Remove both internal and external edges (external will be replaced)
        return !sourceIn && !targetIn;
      });
      return [...remaining, ...updatedExternalEdges];
    });

    setSelectedNode(null);
    setSelectedNodesForGroup([]);
    toast.success(`تم تجميع ${selectedNodesForGroup.length} عقد في مجموعة`);
  }, [selectedNodesForGroup, edges]);

  // Ungroup a group node
  const handleUngroup = useCallback(() => {
    // Find the selected group node
    const groupNodeToUngroup = selectedNodesForGroup.find(n => isGroupNode(n)) || 
      (selectedNode && isGroupNode(selectedNode) ? selectedNode : null);

    if (!groupNodeToUngroup) {
      toast.error('يجب تحديد مجموعة لفك تجميعها');
      return;
    }

    const { restoredNodes, restoredEdges, updatedExternalEdges } = ungroupNode(
      groupNodeToUngroup,
      edges
    );

    // Remove group node and add restored nodes
    setNodes(prev => {
      const filtered = prev.filter(n => n.id !== groupNodeToUngroup.id);
      return [...filtered, ...restoredNodes];
    });

    // Update edges - remove edges to/from group and add restored edges
    setEdges(prev => {
      const filtered = prev.filter(
        e => e.source !== groupNodeToUngroup.id && e.target !== groupNodeToUngroup.id
      );
      return [...filtered, ...restoredEdges, ...updatedExternalEdges];
    });

    setSelectedNode(null);
    setSelectedNodesForGroup([]);
    toast.success(`تم فك تجميع ${restoredNodes.length} عقد`);
  }, [selectedNodesForGroup, selectedNode, edges]);

  // Check if can group (2+ non-group nodes selected)
  const canGroup = selectedNodesForGroup.length >= 2 && 
    selectedNodesForGroup.every(n => !isGroupNode(n));

  // Check if can ungroup (a group node is selected)
  const canUngroup = selectedNodesForGroup.some(n => isGroupNode(n)) ||
    (selectedNode !== null && isGroupNode(selectedNode));

  // Check if can add to group (a node and a group are both selected)
  const selectedGroupNodes = selectedNodesForGroup.filter(n => isGroupNode(n));
  const selectedNonGroupNodes = selectedNodesForGroup.filter(n => !isGroupNode(n));
  const canAddToGroup = selectedGroupNodes.length === 1 && selectedNonGroupNodes.length >= 1;

  // Add selected nodes to a group
  const handleAddToGroup = useCallback(() => {
    if (!canAddToGroup) {
      toast.error('يجب تحديد مجموعة واحدة وعقدة واحدة على الأقل');
      return;
    }

    const targetGroup = selectedGroupNodes[0];
    const nodesToAdd = selectedNonGroupNodes;

    // Get edges connected to nodes being added
    const connectedEdges = edges.filter(e => 
      nodesToAdd.some(n => n.id === e.source || n.id === e.target)
    );

    // Add each node to the group
    let updatedGroup = targetGroup;
    nodesToAdd.forEach(node => {
      updatedGroup = addNodeToGroup(updatedGroup, node, connectedEdges);
    });

    // Remove the added nodes from the canvas
    const addedNodeIds = new Set(nodesToAdd.map(n => n.id));
    setNodes(prev => {
      const filtered = prev.filter(n => !addedNodeIds.has(n.id));
      // Update the group node
      return filtered.map(n => n.id === targetGroup.id ? updatedGroup : n);
    });

    // Remove edges that are now internal to the group
    setEdges(prev => prev.filter(e => {
      const sourceIsAdded = addedNodeIds.has(e.source);
      const targetIsAdded = addedNodeIds.has(e.target);
      // Keep edges that don't involve added nodes, or that go to/from the group
      return !sourceIsAdded && !targetIsAdded;
    }));

    setSelectedNode(null);
    setSelectedNodesForGroup([]);
    toast.success(`تم إضافة ${nodesToAdd.length} عقد للمجموعة`);
  }, [canAddToGroup, selectedGroupNodes, selectedNonGroupNodes, edges]);

  // Handle double-click on node (open group sub-canvas)
  const handleNodeDoubleClick = useCallback((node: WorkflowNode) => {
    if (isGroupNode(node)) {
      setOpenedGroup(node);
    }
  }, []);

  // Handle saving changes from group sub-canvas
  const handleGroupSave = useCallback((updatedGroup: WorkflowNode) => {
    setNodes(prev => prev.map(n => n.id === updatedGroup.id ? updatedGroup : n));
    setOpenedGroup(null);
    toast.success('تم حفظ التغييرات في المجموعة');
  }, []);

  // Handle closing group sub-canvas
  const handleGroupClose = useCallback(() => {
    setOpenedGroup(null);
  }, []);

  // Run single node
  const handleRunNode = useCallback(async (nodeId: string) => {
    const targetNode = nodes.find(n => n.id === nodeId);
    if (!targetNode) {
      toast.error('الـ Node غير موجود');
      return;
    }

    // Initialize execution panel
    setShowExecutionPanel(true);
    setExecutionTotalTime(undefined);
    
    // Find all nodes that will be executed (dependencies + target)
    const allNodes = nodes;
    const allEdges = edges;
    
    // Build reverse graph to find dependencies
    const reverseGraph: Record<string, string[]> = {};
    allNodes.forEach(node => {
      reverseGraph[node.id] = [];
    });
    allEdges.forEach(edge => {
      if (!reverseGraph[edge.target]) {
        reverseGraph[edge.target] = [];
      }
      reverseGraph[edge.target].push(edge.source);
    });

    // Find dependencies using BFS
    const dependencies = new Set<string>();
    const visited = new Set<string>();
    const queue: string[] = [nodeId];
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (visited.has(currentId)) continue;
      visited.add(currentId);
      if (currentId !== nodeId) {
        dependencies.add(currentId);
      }
      const parents = reverseGraph[currentId] || [];
      parents.forEach(parentId => {
        if (!visited.has(parentId)) {
          queue.push(parentId);
        }
      });
    }

    const nodesToExecute = Array.from(dependencies).concat([nodeId]);
    
    // Initialize steps
    const initialSteps = nodesToExecute.map(id => {
      const node = allNodes.find(n => n.id === id);
      const nodeType = nodeRegistry[node?.data.type || ''];
      return {
        nodeId: id,
        nodeName: nodeType?.labelAr || node?.data.type || id,
        status: 'pending' as const,
      };
    });
    setExecutionSteps(initialSteps);

    // Create same context as full workflow execution
    const context: ExecutionContext = {
      currentPrice: 2687 + Math.random() * 20,
      news: news.slice(0, 10),
      technicalIndicators: {
        rsi: 50 + Math.random() * 30 - 15,
        macd: { macd: Math.random() * 2 - 1, signal: 0, histogram: 0 },
        sma: { sma20: 2680, sma50: 2670, sma200: 2600 },
        ema: { ema12: 2685, ema26: 2680 },
        bollingerBands: { upper: 2720, middle: 2680, lower: 2640 },
        supportResistance: { support: [2650, 2600], resistance: [2700, 2750] },
        candlePatterns: [],
        trend: 'bullish',
      },
      macroData: {
        vix: 18 + Math.random() * 10,
        dxy: 104,
      },
    };

    try {
      const result = await executeSingleNode(
        nodeId,
        { ...workflow, nodes, edges },
        context,
        (updatedNodeId: string, nodeResult: NodeResult) => {
          // Update node status in real-time
          setNodes((prev) =>
            prev.map((n) =>
              n.id === updatedNodeId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      status: nodeResult.status,
                      result: nodeResult.result,
                      error: nodeResult.error,
                    },
                  }
                : n
            )
          );

          // Update execution steps
          setExecutionSteps((prev) =>
            prev.map((step) =>
              step.nodeId === updatedNodeId
                ? {
                    ...step,
                    status: nodeResult.status === 'running' ? 'running' : 
                            nodeResult.status === 'completed' ? 'completed' : 
                            nodeResult.status === 'error' ? 'error' : 'pending',
                    executionTime: nodeResult.executionTime,
                    error: nodeResult.error,
                    result: nodeResult.result,
                  }
                : step
            )
          );
        }
      );

      setExecutionTotalTime(result.totalExecutionTime);

      if (result.success) {
        toast.success(`✅ اكتمل تشغيل الـ Node في ${result.totalExecutionTime}ms`);
      } else {
        toast.error(`❌ فشل تشغيل الـ Node: ${result.errors.join(', ')}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`❌ حدث خطأ أثناء تشغيل الـ Node: ${errorMessage}`);
      setExecutionSteps((prev) =>
        prev.map((step) =>
          step.nodeId === nodeId
            ? { ...step, status: 'error' as const, error: errorMessage }
            : step
        )
      );
    }
  }, [workflow, nodes, edges, news]);

  // Config change
  const handleConfigChange = useCallback((nodeId: string, config: Record<string, any>) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, config } } : n
      )
    );
  }, []);

  // Open AI Prompt Editor
  const handleOpenAIPromptEditor = useCallback((nodeId: string) => {
    setAIPromptNodeId(nodeId);
    setShowAIPromptEditor(true);
  }, []);

  // Save AI Prompt
  const handleSaveAIPrompt = useCallback((config: any) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === aiPromptNodeId ? { ...n, data: { ...n.data, config } } : n
      )
    );
    setShowAIPromptEditor(false);
  }, [aiPromptNodeId]);

  return (
    <div className="h-screen flex flex-col bg-zinc-950 overflow-hidden" dir="rtl">
      {/* Toolbar */}
      <WorkflowToolbar
        workflowName={workflow.nameAr || workflow.name}
        isRunning={isRunning}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onRun={handleRun}
        onStop={handleStop}
        onSave={handleSave}
        onLoad={handleLoad}
        onExport={handleExport}
        onImport={handleImport}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onReset={handleReset}
        onSettings={() => setShowParameterPanel(true)}
        onStatusPanel={() => setIsStatusPanelOpen(true)}
        onABTest={() => setShowABTestDashboard(true)}
        onAPIHub={() => setShowAPIHub(true)}
        onGroup={handleGroup}
        onUngroup={handleUngroup}
        onAddToGroup={handleAddToGroup}
        canGroup={canGroup}
        canUngroup={canUngroup}
        canAddToGroup={canAddToGroup}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas */}
        <WorkflowCanvas
          initialNodes={nodes}
          initialEdges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onNodeSelect={handleNodeSelect}
          selectedNodeId={selectedNode?.id}
          onSelectionChange={handleSelectionChange}
          onNodeDoubleClick={handleNodeDoubleClick}
        />

        {/* Group Sub-Canvas (opens when double-clicking a group) */}
        {openedGroup && (
          <GroupSubCanvas
            groupNode={openedGroup}
            onClose={handleGroupClose}
            onSave={handleGroupSave}
          />
        )}

        {/* Config Panel */}
        {selectedNode && (
          <NodeConfigPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
            onDelete={handleDeleteNode}
            onDuplicate={handleDuplicateNode}
            onRun={handleRunNode}
            onConfigChange={handleConfigChange}
          />
        )}

        {/* Sidebar */}
        <WorkflowSidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onDragStart={handleDragStart}
        />
      </div>

      {/* Load Modal */}
      <AnimatePresence>
        {showLoadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowLoadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
                <div className="flex items-center gap-3">
                  <FolderOpen className="w-5 h-5 text-[#F5C518]" />
                  <h2 className="font-bold text-white">فتح Workflow</h2>
                </div>
                <button
                  onClick={() => setShowLoadModal(false)}
                  className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              <div className="p-4 max-h-96 overflow-y-auto space-y-2">
                {getAllWorkflows().map((wf) => (
                  <div
                    key={wf.id}
                    className="flex items-center justify-between p-4 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-pointer transition-colors"
                    onClick={() => handleSelectWorkflow(wf.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Brain className="w-5 h-5 text-[#7C4DFF]" />
                      <div>
                        <div className="text-sm font-medium text-white">{wf.nameAr || wf.name}</div>
                        <div className="text-xs text-zinc-500">
                          {wf.nodes.length} عقدة • {wf.edges.length} رابط
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteWorkflow(wf.id);
                        toast.success('تم حذف الـ Workflow');
                      }}
                      className="p-2 hover:bg-[#FF1744]/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-[#FF1744]" />
                    </button>
                  </div>
                ))}

                {getAllWorkflows().length === 0 && (
                  <div className="text-center py-8 text-zinc-500">
                    <FileJson className="w-12 h-12 mx-auto mb-3 text-zinc-600" />
                    <p>لا توجد Workflows محفوظة</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Prompt Editor */}
      <AIPromptEditor
        isOpen={showAIPromptEditor}
        onClose={() => setShowAIPromptEditor(false)}
        nodeId={aiPromptNodeId}
        initialConfig={
          (nodes.find((n) => n.id === aiPromptNodeId)?.data.config as {
            model: 'openai' | 'gemini' | 'local';
            prompt: string;
            variables: string[];
            temperature: number;
            maxTokens: number;
          }) || {
            model: 'openai' as const,
            prompt: '',
            variables: [],
            temperature: 0.7,
            maxTokens: 1000,
          }
        }
        onSave={handleSaveAIPrompt}
      />

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileImport}
      />

      {/* Parameter Tuning Panel */}
      <ParameterTuningPanel
        isOpen={showParameterPanel}
        onClose={() => setShowParameterPanel(false)}
      />

      {/* A/B Test Dashboard */}
      <ABTestDashboard
        isOpen={showABTestDashboard}
        onClose={() => setShowABTestDashboard(false)}
      />

      {/* API Management Panel */}
      <APIManagementPanel
        isOpen={showAPIHub}
        onClose={() => setShowAPIHub(false)}
        isRTL={true}
      />

      {/* Status Panel */}
      <WorkflowStatusPanel
        isOpen={isStatusPanelOpen}
        onClose={() => setIsStatusPanelOpen(false)}
      />

      {/* Single Node Execution Panel */}
      {selectedNode && (
        <SingleNodeExecutionPanel
          targetNode={selectedNode}
          steps={executionSteps}
          isVisible={showExecutionPanel}
          onClose={() => setShowExecutionPanel(false)}
          totalTime={executionTotalTime}
        />
      )}
    </div>
  );
}

