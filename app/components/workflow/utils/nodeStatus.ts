/**
 * Node Status Types and Utilities
 * أنواع حالة الـ Nodes ووظائف مساعدة
 */

// ============================================================================
// TYPES
// ============================================================================

export type NodeStatusType = 
  | 'idle'           // غير نشط (رمادي)
  | 'running'        // يعمل حالياً (أزرق متحرك)
  | 'completed'     // اكتمل بنجاح (أخضر)
  | 'error'          // خطأ (أحمر)
  | 'warning'        // تحذير (أصفر)
  | 'disabled'       // معطل (رمادي فاتح)
  | 'no_data';       // لا توجد بيانات (برتقالي)

export type EdgeStatusType = 
  | 'active'         // بيانات تتدفق (أخضر متحرك)
  | 'inactive'       // لا توجد بيانات (رمادي)
  | 'error'          // خطأ في الاتصال (أحمر)
  | 'slow';          // بطيء (أصفر)

export interface NodeStatus {
  nodeId: string;
  status: NodeStatusType;
  lastExecutionTime?: Date;
  executionTime?: number; // milliseconds
  dataReceived?: boolean;
  dataSent?: boolean;
  errorMessage?: string;
  warningMessage?: string;
  inputCount: number;
  outputCount: number;
  dataFlowRate?: number; // data points per second
  lastDataReceived?: Date;
  lastDataSent?: Date;
  successCount?: number;
  errorCount?: number;
  totalExecutions?: number;
}

export interface EdgeStatus {
  edgeId: string;
  sourceId: string;
  targetId: string;
  status: EdgeStatusType;
  dataFlowRate?: number;
  lastDataFlow?: Date;
  errorMessage?: string;
  latency?: number; // milliseconds
}

export interface WorkflowHealthMetrics {
  totalNodes: number;
  activeNodes: number;
  errorNodes: number;
  warningNodes: number;
  disabledNodes: number;
  averageExecutionTime: number;
  successRate: number; // 0-100
  totalExecutions: number;
  totalErrors: number;
  dataFlowRate: number; // overall
}

// ============================================================================
// UTILITIES
// ============================================================================

/**
 * Get color for node status
 */
export function getNodeStatusColor(status: NodeStatusType): string {
  switch (status) {
    case 'idle':
      return '#6B7280'; // gray
    case 'running':
      return '#3B82F6'; // blue
    case 'completed':
      return '#10B981'; // green
    case 'error':
      return '#EF4444'; // red
    case 'warning':
      return '#F59E0B'; // yellow
    case 'disabled':
      return '#9CA3AF'; // light gray
    case 'no_data':
      return '#F97316'; // orange
    default:
      return '#6B7280';
  }
}

/**
 * Get icon for node status
 */
export function getNodeStatusIcon(status: NodeStatusType): string {
  switch (status) {
    case 'idle':
      return '⏸️';
    case 'running':
      return '⚙️';
    case 'completed':
      return '✅';
    case 'error':
      return '❌';
    case 'warning':
      return '⚠️';
    case 'disabled':
      return '🚫';
    case 'no_data':
      return '📭';
    default:
      return '⏸️';
  }
}

/**
 * Get color for edge status
 */
export function getEdgeStatusColor(status: EdgeStatusType): string {
  switch (status) {
    case 'active':
      return '#10B981'; // green
    case 'inactive':
      return '#6B7280'; // gray
    case 'error':
      return '#EF4444'; // red
    case 'slow':
      return '#F59E0B'; // yellow
    default:
      return '#6B7280';
  }
}

/**
 * Check if node is healthy
 */
export function isNodeHealthy(status: NodeStatus): boolean {
  return status.status === 'completed' || status.status === 'running';
}

/**
 * Check if edge is active
 */
export function isEdgeActive(status: EdgeStatus): boolean {
  return status.status === 'active';
}

/**
 * Calculate success rate
 */
export function calculateSuccessRate(status: NodeStatus): number {
  if (!status.totalExecutions || status.totalExecutions === 0) {
    return 0;
  }
  const success = status.successCount || 0;
  return (success / status.totalExecutions) * 100;
}

/**
 * Create initial node status
 */
export function createInitialNodeStatus(nodeId: string, inputCount: number = 0, outputCount: number = 0): NodeStatus {
  return {
    nodeId,
    status: 'idle',
    inputCount,
    outputCount,
    dataReceived: false,
    dataSent: false,
    successCount: 0,
    errorCount: 0,
    totalExecutions: 0,
  };
}

/**
 * Create initial edge status
 */
export function createInitialEdgeStatus(edgeId: string, sourceId: string, targetId: string): EdgeStatus {
  return {
    edgeId,
    sourceId,
    targetId,
    status: 'inactive',
  };
}

/**
 * Update node status after execution
 */
export function updateNodeStatusAfterExecution(
  currentStatus: NodeStatus,
  success: boolean,
  executionTime: number,
  errorMessage?: string
): NodeStatus {
  const newStatus: NodeStatus = {
    ...currentStatus,
    lastExecutionTime: new Date(),
    executionTime,
    totalExecutions: (currentStatus.totalExecutions || 0) + 1,
  };

  if (success) {
    newStatus.status = 'completed';
    newStatus.successCount = (currentStatus.successCount || 0) + 1;
    newStatus.errorMessage = undefined;
  } else {
    newStatus.status = 'error';
    newStatus.errorCount = (currentStatus.errorCount || 0) + 1;
    newStatus.errorMessage = errorMessage;
  }

  return newStatus;
}

/**
 * Update node status when data is received
 */
export function updateNodeStatusOnDataReceived(currentStatus: NodeStatus): NodeStatus {
  return {
    ...currentStatus,
    dataReceived: true,
    lastDataReceived: new Date(),
    status: currentStatus.status === 'idle' ? 'running' : currentStatus.status,
  };
}

/**
 * Update node status when data is sent
 */
export function updateNodeStatusOnDataSent(currentStatus: NodeStatus): NodeStatus {
  return {
    ...currentStatus,
    dataSent: true,
    lastDataSent: new Date(),
  };
}








