/**
 * API Usage Tracker
 * تتبع استخدام APIs
 */

import { getAPIRegistry } from './APIRegistry';
import { APIUsageStats, APICategory } from './providers/BaseAPIProvider';

// ============================================================================
// STORAGE KEY
// ============================================================================

const STORAGE_KEY = 'goldmaker_api_usage';

// ============================================================================
// TYPES
// ============================================================================

export interface UsageRecord {
  providerId: string;
  timestamp: Date;
  success: boolean;
  tokens?: number;
  cost?: number;
  latency?: number;
}

export interface UsageSummary {
  totalRequests: number;
  successRate: number;
  totalCost: number;
  totalTokens: number;
  requestsToday: number;
  requestsThisMonth: number;
  byProvider: Record<string, APIUsageStats>;
  byCategory: Record<APICategory, number>;
}

export interface DailyUsage {
  date: string;
  requests: number;
  cost: number;
  tokens: number;
}

export interface QuotaInfo {
  providerId: string;
  limit: number;
  used: number;
  remaining: number;
  percentage: number;
  resetAt?: Date;
}

// ============================================================================
// TRACKER CLASS
// ============================================================================

class APIUsageTrackerClass {
  private usageLog: UsageRecord[] = [];
  private dailyUsage: Map<string, DailyUsage> = new Map();
  private quotas: Map<string, { limit: number; resetAt?: Date }> = new Map();

  constructor() {
    this.loadFromStorage();
    this.scheduleDailyReset();
  }

  // Record a request
  recordRequest(
    providerId: string,
    success: boolean,
    tokens?: number,
    cost?: number,
    latency?: number
  ): void {
    const record: UsageRecord = {
      providerId,
      timestamp: new Date(),
      success,
      tokens,
      cost,
      latency,
    };

    this.usageLog.push(record);
    this.updateDailyUsage(record);
    this.saveToStorage();

    // Also update the provider's internal stats
    const registry = getAPIRegistry();
    const provider = registry.getProvider(providerId);
    if (provider) {
      provider.recordRequest(success, tokens, cost);
    }
  }

  // Get usage summary
  getSummary(): UsageSummary {
    const registry = getAPIRegistry();
    const providers = registry.getAllProviders();
    
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const byProvider: Record<string, APIUsageStats> = {};
    const byCategory: Record<APICategory, number> = {
      ai: 0,
      market: 0,
      news: 0,
      economic: 0,
    };

    let totalRequests = 0;
    let successfulRequests = 0;
    let totalCost = 0;
    let totalTokens = 0;
    let requestsToday = 0;
    let requestsThisMonth = 0;

    providers.forEach(provider => {
      const usage = provider.getUsage();
      byProvider[provider.id] = usage;
      byCategory[provider.category] += usage.totalRequests;
      totalRequests += usage.totalRequests;
      successfulRequests += usage.successfulRequests;
      totalCost += usage.estimatedCost || 0;
      totalTokens += usage.totalTokens || 0;
    });

    // Count today and this month from log
    this.usageLog.forEach(record => {
      const recordDate = new Date(record.timestamp);
      if (recordDate >= todayStart) {
        requestsToday++;
      }
      if (recordDate >= monthStart) {
        requestsThisMonth++;
      }
    });

    return {
      totalRequests,
      successRate: totalRequests > 0 ? (successfulRequests / totalRequests) * 100 : 0,
      totalCost,
      totalTokens,
      requestsToday,
      requestsThisMonth,
      byProvider,
      byCategory,
    };
  }

  // Get daily usage for charts
  getDailyUsage(days: number = 30): DailyUsage[] {
    const result: DailyUsage[] = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const cached = this.dailyUsage.get(dateStr);
      if (cached) {
        result.push(cached);
      } else {
        result.push({ date: dateStr, requests: 0, cost: 0, tokens: 0 });
      }
    }

    return result;
  }

  // Set quota for a provider
  setQuota(providerId: string, limit: number, resetAt?: Date): void {
    this.quotas.set(providerId, { limit, resetAt });
    
    const registry = getAPIRegistry();
    const provider = registry.getProvider(providerId);
    if (provider) {
      provider.configure({
        ...provider.getConfig(),
        rateLimit: limit,
      });
    }
    
    this.saveToStorage();
  }

  // Get quota info for a provider
  getQuotaInfo(providerId: string): QuotaInfo | null {
    const quota = this.quotas.get(providerId);
    if (!quota) return null;

    const registry = getAPIRegistry();
    const provider = registry.getProvider(providerId);
    const usage = provider?.getUsage();
    const used = usage?.quotaUsed || usage?.dailyRequests || 0;

    return {
      providerId,
      limit: quota.limit,
      used,
      remaining: Math.max(0, quota.limit - used),
      percentage: (used / quota.limit) * 100,
      resetAt: quota.resetAt,
    };
  }

  // Get all quota info
  getAllQuotas(): QuotaInfo[] {
    const result: QuotaInfo[] = [];
    this.quotas.forEach((_, providerId) => {
      const info = this.getQuotaInfo(providerId);
      if (info) result.push(info);
    });
    return result;
  }

  // Check if provider has exceeded quota
  isOverQuota(providerId: string): boolean {
    const info = this.getQuotaInfo(providerId);
    return info ? info.used >= info.limit : false;
  }

  // Get providers approaching quota limit
  getProvidersNearQuota(threshold: number = 80): QuotaInfo[] {
    return this.getAllQuotas().filter(q => q.percentage >= threshold);
  }

  // Reset daily counters
  resetDailyCounters(): void {
    const registry = getAPIRegistry();
    registry.getAllProviders().forEach(provider => {
      provider.resetDailyUsage();
    });
  }

  // Reset monthly counters
  resetMonthlyCounters(): void {
    const registry = getAPIRegistry();
    registry.getAllProviders().forEach(provider => {
      provider.resetMonthlyUsage();
    });
    this.usageLog = [];
    this.dailyUsage.clear();
    this.saveToStorage();
  }

  // Export usage data
  exportData(): string {
    return JSON.stringify({
      usageLog: this.usageLog,
      dailyUsage: Object.fromEntries(this.dailyUsage),
      quotas: Object.fromEntries(this.quotas),
      summary: this.getSummary(),
    }, null, 2);
  }

  private updateDailyUsage(record: UsageRecord): void {
    const dateStr = new Date(record.timestamp).toISOString().split('T')[0];
    const existing = this.dailyUsage.get(dateStr) || {
      date: dateStr,
      requests: 0,
      cost: 0,
      tokens: 0,
    };

    existing.requests++;
    existing.cost += record.cost || 0;
    existing.tokens += record.tokens || 0;

    this.dailyUsage.set(dateStr, existing);
  }

  private loadFromStorage(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        this.usageLog = data.usageLog || [];
        this.dailyUsage = new Map(Object.entries(data.dailyUsage || {}));
        this.quotas = new Map(Object.entries(data.quotas || {}));
      }
    } catch (e) {
      console.error('Failed to load usage data:', e);
    }
  }

  private saveToStorage(): void {
    try {
      const data = {
        usageLog: this.usageLog.slice(-1000),  // Keep last 1000 records
        dailyUsage: Object.fromEntries(this.dailyUsage),
        quotas: Object.fromEntries(this.quotas),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save usage data:', e);
    }
  }

  private scheduleDailyReset(): void {
    // Calculate time until midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    setTimeout(() => {
      this.resetDailyCounters();
      // Schedule next reset
      setInterval(() => this.resetDailyCounters(), 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let trackerInstance: APIUsageTrackerClass | null = null;

export function getAPIUsageTracker(): APIUsageTrackerClass {
  if (!trackerInstance) {
    trackerInstance = new APIUsageTrackerClass();
  }
  return trackerInstance;
}

export { APIUsageTrackerClass };
















