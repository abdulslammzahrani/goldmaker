/**
 * API Connection Tester
 * اختبار الاتصال بـ APIs
 */

import { getAPIRegistry } from './APIRegistry';
import { APITestResult, APIStatus } from './providers/BaseAPIProvider';

// ============================================================================
// TYPES
// ============================================================================

export interface BatchTestResult {
  total: number;
  passed: number;
  failed: number;
  results: Record<string, APITestResult>;
  duration: number;
}

export interface ConnectionHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  message: string;
  messageAr: string;
  connectedCount: number;
  totalConfigured: number;
}

// ============================================================================
// TESTER CLASS
// ============================================================================

class APIConnectionTesterClass {
  private testHistory: Map<string, APITestResult[]> = new Map();
  private maxHistorySize = 10;

  // Test a single provider
  async testProvider(providerId: string): Promise<APITestResult | null> {
    const registry = getAPIRegistry();
    const provider = registry.getProvider(providerId);

    if (!provider) {
      return null;
    }

    const result = await provider.runTest();
    this.recordToHistory(providerId, result);
    return result;
  }

  // Test all configured providers
  async testAll(): Promise<BatchTestResult> {
    const registry = getAPIRegistry();
    const startTime = Date.now();
    const results: Record<string, APITestResult> = {};

    const providers = registry.getAllProviders().filter(p => p.hasApiKey() || !p.requiresApiKey);
    
    const testPromises = providers.map(async (provider) => {
      const result = await provider.runTest();
      results[provider.id] = result;
      this.recordToHistory(provider.id, result);
    });

    await Promise.all(testPromises);

    const passed = Object.values(results).filter(r => r.success).length;
    const failed = Object.values(results).filter(r => !r.success).length;

    return {
      total: providers.length,
      passed,
      failed,
      results,
      duration: Date.now() - startTime,
    };
  }

  // Test only enabled providers
  async testEnabled(): Promise<BatchTestResult> {
    const registry = getAPIRegistry();
    const startTime = Date.now();
    const results: Record<string, APITestResult> = {};

    const providers = registry.getEnabledProviders();
    
    const testPromises = providers.map(async (provider) => {
      const result = await provider.runTest();
      results[provider.id] = result;
      this.recordToHistory(provider.id, result);
    });

    await Promise.all(testPromises);

    const passed = Object.values(results).filter(r => r.success).length;
    const failed = Object.values(results).filter(r => !r.success).length;

    return {
      total: providers.length,
      passed,
      failed,
      results,
      duration: Date.now() - startTime,
    };
  }

  // Get overall connection health
  getHealth(): ConnectionHealth {
    const registry = getAPIRegistry();
    const providers = registry.getAllProviders().filter(p => p.hasApiKey() || !p.requiresApiKey);
    const connected = providers.filter(p => p.isConnected());

    const totalConfigured = providers.length;
    const connectedCount = connected.length;
    const ratio = totalConfigured > 0 ? connectedCount / totalConfigured : 0;

    if (ratio >= 0.8) {
      return {
        status: 'healthy',
        message: 'All systems operational',
        messageAr: 'جميع الأنظمة تعمل',
        connectedCount,
        totalConfigured,
      };
    } else if (ratio >= 0.5) {
      return {
        status: 'degraded',
        message: 'Some connections have issues',
        messageAr: 'بعض الاتصالات بها مشاكل',
        connectedCount,
        totalConfigured,
      };
    } else {
      return {
        status: 'unhealthy',
        message: 'Multiple connection failures',
        messageAr: 'فشل في عدة اتصالات',
        connectedCount,
        totalConfigured,
      };
    }
  }

  // Get test history for a provider
  getHistory(providerId: string): APITestResult[] {
    return this.testHistory.get(providerId) || [];
  }

  // Get average latency for a provider
  getAverageLatency(providerId: string): number | null {
    const history = this.testHistory.get(providerId);
    if (!history || history.length === 0) return null;

    const successful = history.filter(r => r.success);
    if (successful.length === 0) return null;

    const sum = successful.reduce((acc, r) => acc + r.latency, 0);
    return Math.round(sum / successful.length);
  }

  // Get uptime percentage for a provider
  getUptime(providerId: string): number | null {
    const history = this.testHistory.get(providerId);
    if (!history || history.length === 0) return null;

    const successful = history.filter(r => r.success).length;
    return Math.round((successful / history.length) * 100);
  }

  // Clear history
  clearHistory(providerId?: string): void {
    if (providerId) {
      this.testHistory.delete(providerId);
    } else {
      this.testHistory.clear();
    }
  }

  private recordToHistory(providerId: string, result: APITestResult): void {
    const history = this.testHistory.get(providerId) || [];
    history.push(result);

    // Keep only recent results
    if (history.length > this.maxHistorySize) {
      history.shift();
    }

    this.testHistory.set(providerId, history);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let testerInstance: APIConnectionTesterClass | null = null;

export function getAPIConnectionTester(): APIConnectionTesterClass {
  if (!testerInstance) {
    testerInstance = new APIConnectionTesterClass();
  }
  return testerInstance;
}

export { APIConnectionTesterClass };
















