/**
 * Workflow Health Monitor Service
 * خدمة مراقبة صحة الـ Workflow
 * 
 * تتبع حالة جميع الـ nodes و edges في الـ workflow
 */

import {
  NodeStatus,
  EdgeStatus,
  WorkflowHealthMetrics,
  NodeStatusType,
  EdgeStatusType,
  createInitialNodeStatus,
  createInitialEdgeStatus,
  updateNodeStatusAfterExecution,
  updateNodeStatusOnDataReceived,
  updateNodeStatusOnDataSent,
  calculateSuccessRate,
} from '../../components/workflow/utils/nodeStatus';
import { WorkflowNode, WorkflowEdge, nodeRegistry } from '../../components/workflow/utils/nodeTypes';
import { getNodeHealthChecker } from './NodeHealthChecker';

export type StatusUpdateCallback = (nodeId: string, status: NodeStatus) => void;
export type EdgeUpdateCallback = (edgeId: string, status: EdgeStatus) => void;
export type MetricsUpdateCallback = (metrics: WorkflowHealthMetrics) => void;

export class WorkflowHealthMonitor {
  private nodeStatuses: Map<string, NodeStatus> = new Map();
  private edgeStatuses: Map<string, EdgeStatus> = new Map();
  private updateCallbacks: Set<StatusUpdateCallback> = new Set();
  private edgeUpdateCallbacks: Set<EdgeUpdateCallback> = new Set();
  private metricsCallbacks: Set<MetricsUpdateCallback> = new Set();
  private updateInterval: number | null = null;

  /**
   * Initialize monitor with nodes and edges
   */
  initialize(nodes: WorkflowNode[], edges: WorkflowEdge[]): void {
    // Store nodes and edges for health checking
    this.currentNodes = nodes;
    this.currentEdges = edges;

    // Initialize node statuses
    nodes.forEach(node => {
      const nodeTypeKey = (node.data?.type || node.type) as string;
      const nodeTypeDef = nodeRegistry[nodeTypeKey];
      const inputCount = nodeTypeDef?.inputs?.length || 0;
      const outputCount = nodeTypeDef?.outputs?.length || 0;
      
      if (!this.nodeStatuses.has(node.id)) {
        this.nodeStatuses.set(
          node.id,
          createInitialNodeStatus(node.id, inputCount, outputCount)
        );
      }
    });

    // Initialize edge statuses
    edges.forEach(edge => {
      const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
      if (!this.edgeStatuses.has(edgeId)) {
        this.edgeStatuses.set(
          edgeId,
          createInitialEdgeStatus(edgeId, edge.source, edge.target)
        );
      }
    });

    // Run automatic health check
    this.runHealthCheck();

    // Start update interval
    this.startUpdateInterval();
  }

  // Store current nodes and edges for health checking
  private currentNodes: WorkflowNode[] = [];
  private currentEdges: WorkflowEdge[] = [];

  /**
   * Run health check on all nodes
   * This checks APIs, connections, and config automatically
   */
  runHealthCheck(): void {
    if (this.currentNodes.length === 0) return;

    const healthChecker = getNodeHealthChecker();
    const results = healthChecker.checkAllNodes(this.currentNodes, this.currentEdges);

    // Update node statuses based on health check results
    results.forEach(result => {
      const currentStatus = this.nodeStatuses.get(result.nodeId);
      if (currentStatus) {
        // Only update if status changed or there's an issue
        if (result.status !== 'idle' || currentStatus.status === 'idle') {
          this.updateNodeStatus(result.nodeId, {
            status: result.status,
            errorMessage: result.status === 'error' ? result.message : undefined,
            warningMessage: result.status === 'warning' || result.status === 'no_data' ? result.message : undefined,
          });
        }
      }
    });

    // Update edge statuses based on node health
    this.currentEdges.forEach(edge => {
      const edgeId = `${edge.source}-${edge.target}-${edge.sourceHandle || ''}-${edge.targetHandle || ''}`;
      const sourceResult = results.find(r => r.nodeId === edge.source);
      const targetResult = results.find(r => r.nodeId === edge.target);

      // If source or target has error, mark edge as error
      if (sourceResult?.status === 'error' || targetResult?.status === 'error') {
        this.setEdgeError(edgeId, 'Node error');
      }
      // If source or target has warning, mark edge as slow
      else if (sourceResult?.status === 'warning' || targetResult?.status === 'warning') {
        this.updateEdgeStatus(edgeId, { status: 'slow' });
      }
      // If both are healthy and connected, mark as active
      else if (sourceResult?.status === 'idle' && targetResult?.status === 'idle') {
        // Keep inactive until workflow runs, but ready
        this.updateEdgeStatus(edgeId, { status: 'inactive' });
      }
    });

    // Update metrics
    this.updateMetrics();
  }

  /**
   * Update node status
   */
  updateNodeStatus(nodeId: string, updates: Partial<NodeStatus>): void {
    const currentStatus = this.nodeStatuses.get(nodeId);
    if (!currentStatus) {
      // Create new status if doesn't exist
      this.nodeStatuses.set(nodeId, {
        ...createInitialNodeStatus(nodeId),
        ...updates,
      });
      this.notifyNodeUpdate(nodeId, this.nodeStatuses.get(nodeId)!);
      return;
    }

    const newStatus: NodeStatus = {
      ...currentStatus,
      ...updates,
    };

    this.nodeStatuses.set(nodeId, newStatus);
    this.notifyNodeUpdate(nodeId, newStatus);
    this.updateMetrics();
  }

  /**
   * Set node status
   */
  setNodeStatus(nodeId: string, status: NodeStatusType, errorMessage?: string): void {
    this.updateNodeStatus(nodeId, {
      status,
      errorMessage,
    });
  }

  /**
   * Mark node as running
   */
  setNodeRunning(nodeId: string): void {
    this.updateNodeStatus(nodeId, {
      status: 'running',
      errorMessage: undefined,
    });
  }

  /**
   * Mark node execution completed
   */
  setNodeCompleted(nodeId: string, executionTime: number): void {
    const currentStatus = this.nodeStatuses.get(nodeId);
    if (currentStatus) {
      const updated = updateNodeStatusAfterExecution(currentStatus, true, executionTime);
      this.nodeStatuses.set(nodeId, updated);
      this.notifyNodeUpdate(nodeId, updated);
      this.updateMetrics();
    }
  }

  /**
   * Mark node execution failed
   */
  setNodeError(nodeId: string, errorMessage: string, executionTime?: number): void {
    const currentStatus = this.nodeStatuses.get(nodeId);
    if (currentStatus) {
      const updated = updateNodeStatusAfterExecution(
        currentStatus,
        false,
        executionTime || 0,
        errorMessage
      );
      this.nodeStatuses.set(nodeId, updated);
      this.notifyNodeUpdate(nodeId, updated);
      this.updateMetrics();
    }
  }

  /**
   * Mark node received data
   */
  setNodeDataReceived(nodeId: string): void {
    const currentStatus = this.nodeStatuses.get(nodeId);
    if (currentStatus) {
      const updated = updateNodeStatusOnDataReceived(currentStatus);
      this.nodeStatuses.set(nodeId, updated);
      this.notifyNodeUpdate(nodeId, updated);
    }
  }

  /**
   * Mark node sent data
   */
  setNodeDataSent(nodeId: string): void {
    const currentStatus = this.nodeStatuses.get(nodeId);
    if (currentStatus) {
      const updated = updateNodeStatusOnDataSent(currentStatus);
      this.nodeStatuses.set(nodeId, updated);
      this.notifyNodeUpdate(nodeId, updated);
    }
  }

  /**
   * Update edge status
   */
  updateEdgeStatus(edgeId: string, updates: Partial<EdgeStatus>): void {
    const currentStatus = this.edgeStatuses.get(edgeId);
    if (!currentStatus) {
      // Try to find edge by source and target
      const edge = Array.from(this.edgeStatuses.values()).find(
        e => e.sourceId === updates.sourceId && e.targetId === updates.targetId
      );
      if (edge) {
        const newStatus: EdgeStatus = {
          ...edge,
          ...updates,
        };
        this.edgeStatuses.set(edge.edgeId, newStatus);
        this.notifyEdgeUpdate(edge.edgeId, newStatus);
      }
      return;
    }

    const newStatus: EdgeStatus = {
      ...currentStatus,
      ...updates,
    };

    this.edgeStatuses.set(edgeId, newStatus);
    this.notifyEdgeUpdate(edgeId, newStatus);
  }

  /**
   * Set edge as active (data flowing)
   */
  setEdgeActive(edgeId: string, dataFlowRate?: number): void {
    this.updateEdgeStatus(edgeId, {
      status: 'active',
      dataFlowRate,
      lastDataFlow: new Date(),
    });
  }

  /**
   * Set edge as inactive
   */
  setEdgeInactive(edgeId: string): void {
    this.updateEdgeStatus(edgeId, {
      status: 'inactive',
      dataFlowRate: 0,
    });
  }

  /**
   * Set edge error
   */
  setEdgeError(edgeId: string, errorMessage: string): void {
    this.updateEdgeStatus(edgeId, {
      status: 'error',
      errorMessage,
    });
  }

  /**
   * Get node status
   */
  getNodeStatus(nodeId: string): NodeStatus | undefined {
    return this.nodeStatuses.get(nodeId);
  }

  /**
   * Get all node statuses
   */
  getAllNodeStatuses(): Map<string, NodeStatus> {
    return new Map(this.nodeStatuses);
  }

  /**
   * Get edge status
   */
  getEdgeStatus(edgeId: string): EdgeStatus | undefined {
    return this.edgeStatuses.get(edgeId);
  }

  /**
   * Get all edge statuses
   */
  getAllEdgeStatuses(): Map<string, EdgeStatus> {
    return new Map(this.edgeStatuses);
  }

  /**
   * Calculate workflow health metrics
   */
  calculateMetrics(): WorkflowHealthMetrics {
    const nodes = Array.from(this.nodeStatuses.values());
    const totalNodes = nodes.length;
    
    const activeNodes = nodes.filter(n => n.status === 'running' || n.status === 'completed').length;
    const errorNodes = nodes.filter(n => n.status === 'error').length;
    const warningNodes = nodes.filter(n => n.status === 'warning').length;
    const disabledNodes = nodes.filter(n => n.status === 'disabled').length;

    const executionTimes = nodes
      .filter(n => n.executionTime !== undefined)
      .map(n => n.executionTime!);
    const averageExecutionTime = executionTimes.length > 0
      ? executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length
      : 0;

    const totalExecutions = nodes.reduce((sum, n) => sum + (n.totalExecutions || 0), 0);
    const totalErrors = nodes.reduce((sum, n) => sum + (n.errorCount || 0), 0);
    const successRate = totalExecutions > 0
      ? ((totalExecutions - totalErrors) / totalExecutions) * 100
      : 0;

    const dataFlowRates = nodes
      .filter(n => n.dataFlowRate !== undefined)
      .map(n => n.dataFlowRate!);
    const dataFlowRate = dataFlowRates.length > 0
      ? dataFlowRates.reduce((a, b) => a + b, 0) / dataFlowRates.length
      : 0;

    return {
      totalNodes,
      activeNodes,
      errorNodes,
      warningNodes,
      disabledNodes,
      averageExecutionTime,
      successRate,
      totalExecutions,
      totalErrors,
      dataFlowRate,
    };
  }

  /**
   * Subscribe to node status updates
   */
  onNodeStatusUpdate(callback: StatusUpdateCallback): () => void {
    this.updateCallbacks.add(callback);
    return () => {
      this.updateCallbacks.delete(callback);
    };
  }

  /**
   * Subscribe to edge status updates
   */
  onEdgeStatusUpdate(callback: EdgeUpdateCallback): () => void {
    this.edgeUpdateCallbacks.add(callback);
    return () => {
      this.edgeUpdateCallbacks.delete(callback);
    };
  }

  /**
   * Subscribe to metrics updates
   */
  onMetricsUpdate(callback: MetricsUpdateCallback): () => void {
    this.metricsCallbacks.add(callback);
    return () => {
      this.metricsCallbacks.delete(callback);
    };
  }

  /**
   * Notify node update
   */
  private notifyNodeUpdate(nodeId: string, status: NodeStatus): void {
    this.updateCallbacks.forEach(callback => {
      try {
        callback(nodeId, status);
      } catch (error) {
        console.error('Error in node status update callback:', error);
      }
    });
  }

  /**
   * Notify edge update
   */
  private notifyEdgeUpdate(edgeId: string, status: EdgeStatus): void {
    this.edgeUpdateCallbacks.forEach(callback => {
      try {
        callback(edgeId, status);
      } catch (error) {
        console.error('Error in edge status update callback:', error);
      }
    });
  }

  /**
   * Update and notify metrics
   */
  private updateMetrics(): void {
    const metrics = this.calculateMetrics();
    this.metricsCallbacks.forEach(callback => {
      try {
        callback(metrics);
      } catch (error) {
        console.error('Error in metrics update callback:', error);
      }
    });
  }

  /**
   * Start update interval
   */
  private startUpdateInterval(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    // Update metrics every 500ms
    this.updateInterval = window.setInterval(() => {
      this.updateMetrics();
    }, 500);
  }

  /**
   * Stop update interval
   */
  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Reset all statuses
   */
  reset(): void {
    this.nodeStatuses.clear();
    this.edgeStatuses.clear();
    this.updateMetrics();
  }

  /**
   * Remove node
   */
  removeNode(nodeId: string): void {
    this.nodeStatuses.delete(nodeId);
    // Remove related edges
    Array.from(this.edgeStatuses.entries()).forEach(([edgeId, edge]) => {
      if (edge.sourceId === nodeId || edge.targetId === nodeId) {
        this.edgeStatuses.delete(edgeId);
      }
    });
    this.updateMetrics();
  }

  /**
   * Remove edge
   */
  removeEdge(edgeId: string): void {
    this.edgeStatuses.delete(edgeId);
  }
}

// Singleton instance
let healthMonitorInstance: WorkflowHealthMonitor | null = null;

export function getWorkflowHealthMonitor(): WorkflowHealthMonitor {
  if (!healthMonitorInstance) {
    healthMonitorInstance = new WorkflowHealthMonitor();
  }
  return healthMonitorInstance;
}

