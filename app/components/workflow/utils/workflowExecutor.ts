/**
 * Workflow Executor
 * تنفيذ الـ Workflow وربط العقد
 */

import { Workflow, WorkflowNode, WorkflowEdge, nodeRegistry, GroupNodeData } from './nodeTypes';
import { getWorkflowHealthMonitor } from '../../../services/workflow/WorkflowHealthMonitor';
import { isGroupNode } from './grouping';

// ============================================================================
// TYPES
// ============================================================================

export interface ExecutionContext {
  currentPrice: number;
  news: any[];
  technicalIndicators: any;
  macroData: any;
  customData?: Record<string, any>;
}

export interface NodeResult {
  nodeId: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
  executionTime?: number;
}

export interface ExecutionResult {
  success: boolean;
  nodeResults: Record<string, NodeResult>;
  finalOutput?: any;
  totalExecutionTime: number;
  errors: string[];
}

export type ExecutionCallback = (nodeId: string, result: NodeResult) => void;

// ============================================================================
// TOPOLOGICAL SORT
// ============================================================================

function topologicalSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const graph: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};

  // Initialize
  nodes.forEach(node => {
    graph[node.id] = [];
    inDegree[node.id] = 0;
  });

  // Build graph
  edges.forEach(edge => {
    if (graph[edge.source]) {
      graph[edge.source].push(edge.target);
      inDegree[edge.target] = (inDegree[edge.target] || 0) + 1;
    }
  });

  // Find nodes with no dependencies
  const queue: string[] = [];
  Object.entries(inDegree).forEach(([nodeId, degree]) => {
    if (degree === 0) queue.push(nodeId);
  });

  const sorted: string[] = [];
  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    sorted.push(nodeId);

    graph[nodeId].forEach(neighbor => {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) {
        queue.push(neighbor);
      }
    });
  }

  return sorted;
}

// ============================================================================
// NODE EXECUTORS
// ============================================================================

const nodeExecutors: Record<string, (node: WorkflowNode, inputs: Record<string, any>, context: ExecutionContext) => Promise<any>> = {
  // Input nodes
  priceData: async (_node, _inputs, context) => {
    return {
      price: context.currentPrice,
      candles: [], // Would fetch from data source
      volume: 100000,
    };
  },

  newsInput: async (_node, _inputs, context) => {
    return {
      news: context.news,
      count: context.news.length,
    };
  },

  technicalInput: async (_node, _inputs, context) => {
    return {
      indicators: context.technicalIndicators,
      rsi: context.technicalIndicators?.rsi || 50,
      macd: context.technicalIndicators?.macd || { macd: 0, signal: 0, histogram: 0 },
    };
  },

  macroData: async (_node, _inputs, context) => {
    return {
      macro: context.macroData,
      vix: context.macroData?.vix || 18,
      dxy: context.macroData?.dxy || 104,
    };
  },

  // Processing nodes
  normalizer: async (node, inputs) => {
    const data = inputs.data;
    if (!data) return { normalized: null, zScore: 0 };

    // Simple normalization
    const value = typeof data === 'number' ? data : data.price || 0;
    const mean = 2650; // Historical mean
    const stdDev = 50;
    const zScore = (value - mean) / stdDev;

    return {
      normalized: { value, zScore },
      zScore,
    };
  },

  sentiment: async (node, inputs) => {
    const news = inputs.news || [];
    
    // Calculate sentiment from news
    let totalSentiment = 0;
    news.forEach((item: any) => {
      if (item.sentiment === 'bullish') totalSentiment += 1;
      else if (item.sentiment === 'bearish') totalSentiment -= 1;
    });

    const score = news.length > 0 ? (totalSentiment / news.length + 1) * 50 : 50;
    const direction = score > 55 ? 'up' : score < 45 ? 'down' : 'neutral';

    return {
      sentiment: { score, direction, newsCount: news.length },
      score,
      direction,
    };
  },

  quantitative: async (node, inputs) => {
    const candles = inputs.candles || [];
    const price = inputs.price || 0;

    return {
      analysis: {
        orderBlocks: [],
        vwap: { value: price, upper: price * 1.01, lower: price * 0.99 },
      },
      orderBlocks: [],
      vwap: { value: price, upper: price * 1.01, lower: price * 0.99 },
      signal: { type: 'HOLD', strength: 50 },
    };
  },

  regime: async (node, inputs) => {
    const macro = inputs.macro || {};
    const vix = macro.vix || 18;
    
    let regime = 'EXPANSION';
    if (vix > 30) regime = 'RECESSION';
    else if (vix > 25) regime = 'INFLATION';

    const goldBias = regime === 'RECESSION' || regime === 'INFLATION' ? 'BULLISH' : 'NEUTRAL';

    return {
      regime,
      analysis: { vix, regime, goldBias },
      goldBias,
    };
  },

  // AI nodes
  ai: async (node, inputs) => {
    const config = node.data.config;
    const prompt = config.prompt || '';
    const context = inputs.context;

    // For now, return mock result
    // In production, this would call the AI service
    return {
      result: { analysis: 'AI analysis placeholder', context },
      confidence: 75,
    };
  },

  decision: async (node, inputs) => {
    const sentiment = inputs.sentiment?.score || 50;
    const regime = inputs.regime?.regime || 'NEUTRAL';
    const technical = inputs.technical?.zScore || 0;
    const quantitative = inputs.quantitative?.signal?.type || 'HOLD';

    // Simple decision logic
    let decision = 'HOLD';
    let confidence = 50;

    if (sentiment > 60 && technical > 1) {
      decision = 'STRONG_BUY';
      confidence = 80;
    } else if (sentiment > 55 && technical > 0.5) {
      decision = 'DIP_BUY';
      confidence = 70;
    } else if (sentiment < 40 && technical < -1) {
      decision = 'BIG_SHORT';
      confidence = 80;
    } else if (sentiment < 45 && technical < -0.5) {
      decision = 'RALLY_SELL';
      confidence = 70;
    }

    return {
      decision,
      confidence,
      action: {
        decision,
        confidence,
        sentiment,
        regime,
        technical,
        timestamp: new Date(),
      },
    };
  },

  prediction: async (node, inputs) => {
    const data = inputs.data || {};
    const basePrice = data.price || 2650;
    
    return {
      prediction: {
        '1h': basePrice * (1 + (Math.random() - 0.5) * 0.01),
        '4h': basePrice * (1 + (Math.random() - 0.5) * 0.02),
        '1d': basePrice * (1 + (Math.random() - 0.5) * 0.03),
      },
      priceTarget: basePrice * 1.01,
      confidence: 70,
    };
  },

  // Output nodes
  signalOutput: async (node, inputs) => {
    return {
      signal: inputs.decision,
      timestamp: new Date(),
    };
  },

  alert: async (node, inputs) => {
    const trigger = inputs.trigger;
    return {
      triggered: !!trigger,
      message: trigger ? 'Alert triggered' : 'No alert',
      timestamp: new Date(),
    };
  },

  display: async (node, inputs) => {
    return {
      displayData: inputs.data,
      timestamp: new Date(),
    };
  },

  // Group node executor - executes all child nodes in order
  group: async (node, inputs, context) => {
    const groupData = node.data as GroupNodeData;
    const childNodes = groupData.childNodes || [];
    const childEdges = groupData.childEdges || [];
    
    if (childNodes.length === 0) {
      return { result: 'Empty group', inputs };
    }
    
    // Get execution order for child nodes
    const childExecutionOrder = topologicalSort(childNodes, childEdges);
    
    // Execute each child node
    const childResults: Record<string, any> = {};
    let lastOutput: any = inputs;
    
    for (const childId of childExecutionOrder) {
      const childNode = childNodes.find(n => n.id === childId);
      if (!childNode) continue;
      
      const nodeType = childNode.data?.type || childNode.type;
      const executor = nodeExecutors[nodeType as string];
      
      if (executor) {
        // Get inputs from connected edges
        const childInputs: Record<string, any> = {};
        childEdges
          .filter(e => e.target === childId)
          .forEach(e => {
            const sourceResult = childResults[e.source];
            if (sourceResult) {
              childInputs[e.targetHandle || 'input'] = sourceResult[e.sourceHandle || 'output'] || sourceResult;
            }
          });
        
        // If no internal inputs, use external inputs
        if (Object.keys(childInputs).length === 0) {
          Object.assign(childInputs, inputs);
        }
        
        try {
          const result = await executor(childNode, childInputs, context);
          childResults[childId] = result;
          lastOutput = result;
        } catch (error) {
          childResults[childId] = { error: String(error) };
        }
      }
    }
    
    return {
      ...lastOutput,
      childResults,
      groupName: groupData.name,
      nodesExecuted: childNodes.length,
    };
  },
};

// ============================================================================
// EXECUTOR
// ============================================================================

export async function executeWorkflow(
  workflow: Workflow,
  context: ExecutionContext,
  onNodeUpdate?: ExecutionCallback
): Promise<ExecutionResult> {
  const startTime = Date.now();
  const nodeResults: Record<string, NodeResult> = {};
  const errors: string[] = [];

  // Initialize Health Monitor
  const healthMonitor = getWorkflowHealthMonitor();
  healthMonitor.initialize(workflow.nodes, workflow.edges);

  // Get execution order
  const executionOrder = topologicalSort(workflow.nodes, workflow.edges);

  // Build edge map for inputs
  const inputsMap: Record<string, Record<string, any>> = {};
  workflow.nodes.forEach(node => {
    inputsMap[node.id] = {};
  });

  // Execute nodes in order
  for (const nodeId of executionOrder) {
    const node = workflow.nodes.find(n => n.id === nodeId);
    if (!node) continue;

    const nodeType = node.data.type;
    const executor = nodeExecutors[nodeType];

    // Mark as running in Health Monitor
    healthMonitor.setNodeRunning(nodeId);
    const runningResult: NodeResult = { nodeId, status: 'running' };
    nodeResults[nodeId] = runningResult;
    onNodeUpdate?.(nodeId, runningResult);

    const nodeStartTime = Date.now();
    try {
      
      // Mark data received if node has inputs
      const hasInputs = workflow.edges.some(e => e.target === nodeId);
      if (hasInputs) {
        healthMonitor.setNodeDataReceived(nodeId);
      }
      
      // Get inputs from connected nodes
      const inputs = inputsMap[nodeId];
      
      // Execute node
      let result: any;
      if (executor) {
        result = await executor(node, inputs, context);
      } else {
        result = { message: `No executor for node type: ${nodeType}` };
      }

      const executionTime = Date.now() - nodeStartTime;

      // Mark as completed in Health Monitor
      healthMonitor.setNodeCompleted(nodeId, executionTime);
      healthMonitor.setNodeDataSent(nodeId);

      // Store result
      const completedResult: NodeResult = {
        nodeId,
        status: 'completed',
        result,
        executionTime,
      };
      nodeResults[nodeId] = completedResult;
      onNodeUpdate?.(nodeId, completedResult);

      // Pass outputs to connected nodes and update edge statuses
      workflow.edges
        .filter(edge => edge.source === nodeId)
        .forEach(edge => {
          const targetInputs = inputsMap[edge.target] || {};
          const sourcePort = edge.data?.sourcePort || 'result';
          const targetPort = edge.data?.targetPort || 'data';
          
          targetInputs[targetPort] = result[sourcePort] ?? result;
          inputsMap[edge.target] = targetInputs;

          // Mark edge as active
          const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
          healthMonitor.setEdgeActive(edgeId, 1); // 1 data point per execution
        });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`Node ${nodeId}: ${errorMessage}`);

      // Mark as error in Health Monitor
      const executionTime = Date.now() - nodeStartTime;
      healthMonitor.setNodeError(nodeId, errorMessage, executionTime);

      // Mark connected edges as error
      workflow.edges
        .filter(edge => edge.source === nodeId || edge.target === nodeId)
        .forEach(edge => {
          const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
          healthMonitor.setEdgeError(edgeId, errorMessage);
        });

      const errorResult: NodeResult = {
        nodeId,
        status: 'error',
        error: errorMessage,
      };
      nodeResults[nodeId] = errorResult;
      onNodeUpdate?.(nodeId, errorResult);
    }
  }

  // Mark inactive edges
  workflow.edges.forEach(edge => {
    const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
    const edgeStatus = healthMonitor.getEdgeStatus(edgeId);
    if (edgeStatus && edgeStatus.status === 'inactive') {
      // Keep inactive if no data flowed
    }
  });

  // Find final output (last output node)
  const outputNodes = workflow.nodes.filter(n => 
    nodeRegistry[n.data.type]?.category === 'output'
  );
  const lastOutputNode = outputNodes[outputNodes.length - 1];
  const finalOutput = lastOutputNode 
    ? nodeResults[lastOutputNode.id]?.result 
    : undefined;

  return {
    success: errors.length === 0,
    nodeResults,
    finalOutput,
    totalExecutionTime: Date.now() - startTime,
    errors,
  };
}

// ============================================================================
// SINGLE NODE EXECUTION
// ============================================================================

/**
 * Find all dependencies (ancestors) of a node using BFS backwards
 */
function findNodeDependencies(
  targetNodeId: string,
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): Set<string> {
  const dependencies = new Set<string>();
  const visited = new Set<string>();
  const queue: string[] = [targetNodeId];

  // Build reverse graph (from target to source)
  const reverseGraph: Record<string, string[]> = {};
  nodes.forEach(node => {
    reverseGraph[node.id] = [];
  });
  edges.forEach(edge => {
    if (!reverseGraph[edge.target]) {
      reverseGraph[edge.target] = [];
    }
    reverseGraph[edge.target].push(edge.source);
  });

  // BFS backwards
  while (queue.length > 0) {
    const currentNodeId = queue.shift()!;
    if (visited.has(currentNodeId)) continue;
    visited.add(currentNodeId);

    // Add to dependencies (except the target node itself)
    if (currentNodeId !== targetNodeId) {
      dependencies.add(currentNodeId);
    }

    // Add parents to queue
    const parents = reverseGraph[currentNodeId] || [];
    parents.forEach(parentId => {
      if (!visited.has(parentId)) {
        queue.push(parentId);
      }
    });
  }

  return dependencies;
}

/**
 * Execute a single node with all its dependencies
 */
export async function executeSingleNode(
  nodeId: string,
  workflow: Workflow,
  context: ExecutionContext,
  onNodeUpdate?: ExecutionCallback
): Promise<ExecutionResult> {
  const startTime = Date.now();
  const nodeResults: Record<string, NodeResult> = {};
  const errors: string[] = [];

  // Find the target node
  const targetNode = workflow.nodes.find(n => n.id === nodeId);
  if (!targetNode) {
    return {
      success: false,
      nodeResults: {},
      totalExecutionTime: Date.now() - startTime,
      errors: [`Node ${nodeId} not found`],
    };
  }

  // Initialize Health Monitor
  const healthMonitor = getWorkflowHealthMonitor();
  healthMonitor.initialize(workflow.nodes, workflow.edges);

  // Find all dependencies
  const dependencies = findNodeDependencies(nodeId, workflow.nodes, workflow.edges);
  const nodesToExecute = Array.from(dependencies).concat([nodeId]);

  // Get execution order for these nodes only
  const allExecutionOrder = topologicalSort(workflow.nodes, workflow.edges);
  const executionOrder = allExecutionOrder.filter(id => nodesToExecute.includes(id));

  // Build edge map for inputs
  const inputsMap: Record<string, Record<string, any>> = {};
  nodesToExecute.forEach(nodeId => {
    inputsMap[nodeId] = {};
  });

  // Execute nodes in order
  for (const currentNodeId of executionOrder) {
    const node = workflow.nodes.find(n => n.id === currentNodeId);
    if (!node) continue;

    const nodeType = node.data.type;
    const executor = nodeExecutors[nodeType];

    // Mark as running in Health Monitor
    healthMonitor.setNodeRunning(currentNodeId);
    const runningResult: NodeResult = { nodeId: currentNodeId, status: 'running' };
    nodeResults[currentNodeId] = runningResult;
    onNodeUpdate?.(currentNodeId, runningResult);

    const nodeStartTime = Date.now();
    try {
      // Mark data received if node has inputs
      const hasInputs = workflow.edges.some(e => e.target === currentNodeId);
      if (hasInputs) {
        healthMonitor.setNodeDataReceived(currentNodeId);
      }

      // Get inputs from connected nodes
      const inputs = inputsMap[currentNodeId];

      // Execute node
      let result: any;
      if (executor) {
        result = await executor(node, inputs, context);
      } else {
        result = { message: `No executor for node type: ${nodeType}` };
      }

      const executionTime = Date.now() - nodeStartTime;

      // Mark as completed in Health Monitor
      healthMonitor.setNodeCompleted(currentNodeId, executionTime);
      healthMonitor.setNodeDataSent(currentNodeId);

      // Store result
      const completedResult: NodeResult = {
        nodeId: currentNodeId,
        status: 'completed',
        result,
        executionTime,
      };
      nodeResults[currentNodeId] = completedResult;
      onNodeUpdate?.(currentNodeId, completedResult);

      // Pass outputs to connected nodes and update edge statuses
      workflow.edges
        .filter(edge => edge.source === currentNodeId)
        .forEach(edge => {
          // Only update inputs for nodes we're executing
          if (nodesToExecute.includes(edge.target)) {
            const targetInputs = inputsMap[edge.target] || {};
            const sourcePort = edge.data?.sourcePort || 'result';
            const targetPort = edge.data?.targetPort || 'data';

            targetInputs[targetPort] = result[sourcePort] ?? result;
            inputsMap[edge.target] = targetInputs;
          }

          // Mark edge as active
          const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
          healthMonitor.setEdgeActive(edgeId, 1);
        });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`Node ${currentNodeId}: ${errorMessage}`);

      // Mark as error in Health Monitor
      const executionTime = Date.now() - nodeStartTime;
      healthMonitor.setNodeError(currentNodeId, errorMessage, executionTime);

      // Mark connected edges as error
      workflow.edges
        .filter(edge => edge.source === currentNodeId || edge.target === currentNodeId)
        .forEach(edge => {
          const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
          healthMonitor.setEdgeError(edgeId, errorMessage);
        });

      const errorResult: NodeResult = {
        nodeId: currentNodeId,
        status: 'error',
        error: errorMessage,
      };
      nodeResults[currentNodeId] = errorResult;
      onNodeUpdate?.(currentNodeId, errorResult);

      // If target node failed, stop execution
      if (currentNodeId === nodeId) {
        break;
      }
    }
  }

  // Get final output (the target node's result)
  const finalOutput = nodeResults[nodeId]?.result;

  return {
    success: errors.length === 0 && nodeResults[nodeId]?.status === 'completed',
    nodeResults,
    finalOutput,
    totalExecutionTime: Date.now() - startTime,
    errors,
  };
}

// ============================================================================
// HELPERS
// ============================================================================

export function validateWorkflow(workflow: Workflow): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check for required nodes
  const hasInputs = workflow.nodes.some(n => 
    nodeRegistry[n.data.type]?.category === 'input'
  );
  if (!hasInputs) {
    errors.push('Workflow must have at least one input node');
  }

  const hasOutputs = workflow.nodes.some(n => 
    nodeRegistry[n.data.type]?.category === 'output'
  );
  if (!hasOutputs) {
    errors.push('Workflow must have at least one output node');
  }

  // Check for disconnected nodes
  const connectedNodes = new Set<string>();
  workflow.edges.forEach(edge => {
    connectedNodes.add(edge.source);
    connectedNodes.add(edge.target);
  });

  workflow.nodes.forEach(node => {
    const nodeType = nodeRegistry[node.data.type];
    if (nodeType?.category !== 'input' && !connectedNodes.has(node.id)) {
      errors.push(`Node "${node.id}" is not connected`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}









