/**
 * Node Health Checker
 * فحص صحة الـ Nodes تلقائياً عند التهيئة
 * 
 * يتحقق من:
 * - وجود API keys المطلوبة
 * - صحة الإعدادات
 * - اتصال المدخلات
 */

import { WorkflowNode, WorkflowEdge, nodeRegistry } from '../../components/workflow/utils/nodeTypes';
import { NodeStatusType } from '../../components/workflow/utils/nodeStatus';
import { hasAPIKey, getAPIKeyDefinition, NODE_API_REQUIREMENTS } from '../../utils/apiKeysStorage';

// ============================================================================
// TYPES
// ============================================================================

export interface HealthCheckResult {
  nodeId: string;
  status: NodeStatusType;
  message?: string;
  details?: {
    hasRequiredApiKey?: boolean;
    hasValidConfig?: boolean;
    hasRequiredInputs?: boolean;
    isConnected?: boolean;
  };
}

export interface NodeRequirements {
  requiresApiKey?: string; // Key name in localStorage
  requiredInputs?: string[]; // Required input port IDs
  validateConfig?: (config: Record<string, any>) => { valid: boolean; message?: string };
}

// ============================================================================
// NODE REQUIREMENTS MAP
// ============================================================================

const nodeRequirements: Record<string, NodeRequirements> = {
  // Input nodes with API requirements
  binanceInput: {
    requiresApiKey: 'binance_api_key',
  },
  newsInput: {
    requiresApiKey: 'newsapi_key',
  },
  tradingEconomics: {
    requiresApiKey: 'trading_economics_key',
  },
  apiInput: {
    requiresApiKey: 'custom_api_key',
    validateConfig: (config) => {
      if (!config.url) {
        return { valid: false, message: 'يجب تحديد URL للـ API' };
      }
      return { valid: true };
    },
  },
  twitterInput: {
    requiresApiKey: 'twitter_api_key',
  },
  
  // Processing nodes with required inputs
  normalizer: {
    requiredInputs: ['data'],
  },
  sentiment: {
    requiredInputs: ['news'],
  },
  quantitative: {
    requiredInputs: ['candles'],
  },
  regime: {
    requiredInputs: ['macro'],
  },
  correlation: {
    requiredInputs: ['data1', 'data2'],
  },
  
  // AI nodes with requirements
  ai: {
    validateConfig: (config) => {
      if (!config.prompt || config.prompt.trim() === '') {
        return { valid: false, message: 'يجب كتابة prompt للـ AI' };
      }
      return { valid: true };
    },
    requiredInputs: ['context'],
  },
  decision: {
    requiredInputs: ['sentiment', 'technical'],
  },
  prediction: {
    requiredInputs: ['data'],
  },
  'multi-ai': {
    requiredInputs: ['context'],
  },
  
  // Output nodes
  signalOutput: {
    requiredInputs: ['decision'],
  },
  alert: {
    requiredInputs: ['trigger'],
  },
  display: {
    requiredInputs: ['data'],
  },
};

// ============================================================================
// HEALTH CHECKER
// ============================================================================

export class NodeHealthChecker {
  /**
   * Check if an API key exists (using unified storage)
   */
  private hasApiKey(keyName: string): boolean {
    return hasAPIKey(keyName);
  }
  
  /**
   * Get API key display name
   */
  private getApiKeyDisplayName(keyName: string): string {
    const def = getAPIKeyDefinition(keyName);
    return def?.nameAr || keyName;
  }

  /**
   * Check if a node has required inputs connected
   */
  private hasRequiredInputs(
    node: WorkflowNode,
    edges: WorkflowEdge[],
    requiredInputs: string[]
  ): { connected: boolean; missing: string[] } {
    const connectedInputs = edges
      .filter(e => e.target === node.id)
      .map(e => e.targetHandle || 'data');
    
    const missing = requiredInputs.filter(input => !connectedInputs.includes(input));
    
    return {
      connected: missing.length === 0,
      missing,
    };
  }

  /**
   * Check health of a single node
   */
  checkNode(node: WorkflowNode, edges: WorkflowEdge[]): HealthCheckResult {
    const nodeType = (node.data?.type || node.type) as string;
    const requirements = nodeRequirements[nodeType];
    const nodeTypeDef = nodeRegistry[nodeType];
    
    const result: HealthCheckResult = {
      nodeId: node.id,
      status: 'idle',
      details: {
        hasRequiredApiKey: true,
        hasValidConfig: true,
        hasRequiredInputs: true,
        isConnected: true,
      },
    };

    // Skip if no requirements defined
    if (!requirements) {
      // Check if node has any connections (for input nodes, output is checked)
      const isInputNode = nodeTypeDef?.category === 'input';
      const isOutputNode = nodeTypeDef?.category === 'output';
      
      if (isInputNode) {
        const hasOutputConnections = edges.some(e => e.source === node.id);
        if (!hasOutputConnections) {
          result.status = 'warning';
          result.message = 'هذا الـ node غير متصل بأي node آخر';
          result.details!.isConnected = false;
        }
      } else if (isOutputNode) {
        const hasInputConnections = edges.some(e => e.target === node.id);
        if (!hasInputConnections) {
          result.status = 'warning';
          result.message = 'هذا الـ node لا يستقبل أي بيانات';
          result.details!.isConnected = false;
        }
      }
      
      return result;
    }

    // Check API key requirement
    if (requirements.requiresApiKey) {
      const hasKey = this.hasApiKey(requirements.requiresApiKey);
      result.details!.hasRequiredApiKey = hasKey;
      
      if (!hasKey) {
        result.status = 'error';
        result.message = `مطلوب: ${this.getApiKeyDisplayName(requirements.requiresApiKey)}`;
        return result;
      }
    }

    // Check config validation
    if (requirements.validateConfig) {
      const config = node.data?.config || {};
      const validation = requirements.validateConfig(config);
      result.details!.hasValidConfig = validation.valid;
      
      if (!validation.valid) {
        result.status = 'warning';
        result.message = validation.message || 'إعدادات غير صالحة';
        return result;
      }
    }

    // Check required inputs
    if (requirements.requiredInputs && requirements.requiredInputs.length > 0) {
      const { connected, missing } = this.hasRequiredInputs(
        node,
        edges,
        requirements.requiredInputs
      );
      result.details!.hasRequiredInputs = connected;
      
      if (!connected) {
        result.status = 'no_data';
        result.message = `مدخلات غير متصلة: ${missing.join(', ')}`;
        return result;
      }
    }

    // Check general connectivity for processing nodes
    const isProcessingNode = nodeTypeDef?.category === 'processing';
    const isAINode = nodeTypeDef?.category === 'ai';
    
    if (isProcessingNode || isAINode) {
      const hasInputConnections = edges.some(e => e.target === node.id);
      const hasOutputConnections = edges.some(e => e.source === node.id);
      
      if (!hasInputConnections) {
        result.status = 'no_data';
        result.message = 'لا توجد بيانات مدخلة';
        result.details!.isConnected = false;
        return result;
      }
      
      if (!hasOutputConnections) {
        result.status = 'warning';
        result.message = 'المخرجات غير متصلة بأي node';
        result.details!.isConnected = false;
        return result;
      }
    }

    // All checks passed
    result.status = 'idle';
    return result;
  }

  /**
   * Check health of all nodes
   */
  checkAllNodes(nodes: WorkflowNode[], edges: WorkflowEdge[]): HealthCheckResult[] {
    return nodes.map(node => this.checkNode(node, edges));
  }

  /**
   * Get summary of health check
   */
  getSummary(results: HealthCheckResult[]): {
    total: number;
    healthy: number;
    warnings: number;
    errors: number;
    noData: number;
  } {
    return {
      total: results.length,
      healthy: results.filter(r => r.status === 'idle' || r.status === 'completed').length,
      warnings: results.filter(r => r.status === 'warning').length,
      errors: results.filter(r => r.status === 'error').length,
      noData: results.filter(r => r.status === 'no_data').length,
    };
  }
}

// Singleton instance
let healthCheckerInstance: NodeHealthChecker | null = null;

export function getNodeHealthChecker(): NodeHealthChecker {
  if (!healthCheckerInstance) {
    healthCheckerInstance = new NodeHealthChecker();
  }
  return healthCheckerInstance;
}

