/**
 * Performance Tracker
 * تتبع أداء الخوارزميات
 */

// ============================================================================
// TYPES
// ============================================================================

export interface PredictionRecord {
  id: string;
  timestamp: Date;
  decision: string;
  confidence: number;
  priceAtPrediction: number;
  priceTarget?: number;
  stopLoss?: number;
  parameters: Record<string, any>;
  aiProviders?: string[];
  consensusStrength?: string;
  actualOutcome?: 'correct' | 'incorrect' | 'pending';
  priceAtOutcome?: number;
  profitLoss?: number;
  outcomeTimestamp?: Date;
}

export interface PerformanceMetrics {
  totalPredictions: number;
  correctPredictions: number;
  accuracy: number;
  totalProfitLoss: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  maxWin: number;
  maxLoss: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
  expectancy: number;
  avgHoldingTime: number;  // minutes
  bestDay: { date: string; pnl: number };
  worstDay: { date: string; pnl: number };
}

export interface PerformanceSnapshot {
  timestamp: Date;
  metrics: PerformanceMetrics;
  parameters: Record<string, any>;
}

export interface DailyPerformance {
  date: string;
  predictions: number;
  correct: number;
  profitLoss: number;
  winRate: number;
}

// ============================================================================
// STORAGE KEY
// ============================================================================

const RECORDS_KEY = 'goldmaker_prediction_records';
const SNAPSHOTS_KEY = 'goldmaker_performance_snapshots';

// ============================================================================
// PERFORMANCE TRACKER CLASS
// ============================================================================

class PerformanceTrackerClass {
  private records: Map<string, PredictionRecord> = new Map();
  private snapshots: PerformanceSnapshot[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    // Load records
    try {
      const savedRecords = localStorage.getItem(RECORDS_KEY);
      if (savedRecords) {
        const records = JSON.parse(savedRecords);
        records.forEach((record: PredictionRecord) => {
          record.timestamp = new Date(record.timestamp);
          if (record.outcomeTimestamp) {
            record.outcomeTimestamp = new Date(record.outcomeTimestamp);
          }
          this.records.set(record.id, record);
        });
      }
    } catch (e) {
      console.error('Failed to load prediction records:', e);
    }

    // Load snapshots
    try {
      const savedSnapshots = localStorage.getItem(SNAPSHOTS_KEY);
      if (savedSnapshots) {
        this.snapshots = JSON.parse(savedSnapshots).map((s: any) => ({
          ...s,
          timestamp: new Date(s.timestamp),
        }));
      }
    } catch (e) {
      console.error('Failed to load performance snapshots:', e);
    }
  }

  private saveRecords(): void {
    const records = Array.from(this.records.values());
    // Keep last 10000 records
    const trimmed = records.slice(-10000);
    localStorage.setItem(RECORDS_KEY, JSON.stringify(trimmed));
    this.notifyListeners();
  }

  private saveSnapshots(): void {
    // Keep last 365 snapshots (1 year of daily)
    const trimmed = this.snapshots.slice(-365);
    localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(trimmed));
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  // Record a new prediction
  recordPrediction(
    decision: string,
    confidence: number,
    priceAtPrediction: number,
    parameters: Record<string, any>,
    options?: {
      priceTarget?: number;
      stopLoss?: number;
      aiProviders?: string[];
      consensusStrength?: string;
    }
  ): string {
    const id = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const record: PredictionRecord = {
      id,
      timestamp: new Date(),
      decision,
      confidence,
      priceAtPrediction,
      priceTarget: options?.priceTarget,
      stopLoss: options?.stopLoss,
      parameters: { ...parameters },
      aiProviders: options?.aiProviders,
      consensusStrength: options?.consensusStrength,
      actualOutcome: 'pending',
    };

    this.records.set(id, record);
    this.saveRecords();

    return id;
  }

  // Update prediction outcome
  updateOutcome(
    id: string,
    outcome: 'correct' | 'incorrect',
    priceAtOutcome: number,
    profitLoss: number
  ): boolean {
    const record = this.records.get(id);
    if (!record) return false;

    record.actualOutcome = outcome;
    record.priceAtOutcome = priceAtOutcome;
    record.profitLoss = profitLoss;
    record.outcomeTimestamp = new Date();

    this.saveRecords();
    return true;
  }

  // Get all records
  getAllRecords(): PredictionRecord[] {
    return Array.from(this.records.values()).sort(
      (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
    );
  }

  // Get records within a time range
  getRecordsInRange(startDate: Date, endDate: Date): PredictionRecord[] {
    return this.getAllRecords().filter(
      (r) => r.timestamp >= startDate && r.timestamp <= endDate
    );
  }

  // Get pending predictions
  getPendingPredictions(): PredictionRecord[] {
    return this.getAllRecords().filter((r) => r.actualOutcome === 'pending');
  }

  // Calculate current metrics
  calculateMetrics(records?: PredictionRecord[]): PerformanceMetrics {
    const allRecords = records || this.getAllRecords();
    const completedRecords = allRecords.filter((r) => r.actualOutcome !== 'pending');

    if (completedRecords.length === 0) {
      return this.createEmptyMetrics();
    }

    const correctRecords = completedRecords.filter((r) => r.actualOutcome === 'correct');
    const winningRecords = completedRecords.filter((r) => (r.profitLoss || 0) > 0);
    const losingRecords = completedRecords.filter((r) => (r.profitLoss || 0) < 0);

    // Calculate basic metrics
    const totalPL = completedRecords.reduce((sum, r) => sum + (r.profitLoss || 0), 0);
    const totalWins = winningRecords.reduce((sum, r) => sum + (r.profitLoss || 0), 0);
    const totalLosses = Math.abs(losingRecords.reduce((sum, r) => sum + (r.profitLoss || 0), 0));

    const avgWin = winningRecords.length > 0 ? totalWins / winningRecords.length : 0;
    const avgLoss = losingRecords.length > 0 ? totalLosses / losingRecords.length : 0;

    const maxWin = Math.max(...completedRecords.map((r) => r.profitLoss || 0), 0);
    const maxLoss = Math.min(...completedRecords.map((r) => r.profitLoss || 0), 0);

    // Calculate max drawdown
    let peak = 0;
    let maxDrawdown = 0;
    let cumulative = 0;
    completedRecords.forEach((r) => {
      cumulative += r.profitLoss || 0;
      if (cumulative > peak) peak = cumulative;
      const drawdown = peak - cumulative;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    // Calculate Sharpe Ratio
    const returns = completedRecords.map((r) => r.profitLoss || 0);
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Annualized

    // Profit Factor
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0;

    // Expectancy
    const winRate = winningRecords.length / completedRecords.length;
    const expectancy = winRate * avgWin - (1 - winRate) * avgLoss;

    // Average holding time
    const holdingTimes = completedRecords
      .filter((r) => r.outcomeTimestamp)
      .map((r) => (r.outcomeTimestamp!.getTime() - r.timestamp.getTime()) / 60000);
    const avgHoldingTime =
      holdingTimes.length > 0
        ? holdingTimes.reduce((a, b) => a + b, 0) / holdingTimes.length
        : 0;

    // Best and worst day
    const dailyPnL = this.calculateDailyPerformance(completedRecords);
    const sortedDays = [...dailyPnL].sort((a, b) => b.profitLoss - a.profitLoss);
    const bestDay = sortedDays[0] || { date: '', pnl: 0 };
    const worstDay = sortedDays[sortedDays.length - 1] || { date: '', pnl: 0 };

    return {
      totalPredictions: completedRecords.length,
      correctPredictions: correctRecords.length,
      accuracy: (correctRecords.length / completedRecords.length) * 100,
      totalProfitLoss: totalPL,
      winRate: winRate * 100,
      avgWin,
      avgLoss,
      maxWin,
      maxLoss: Math.abs(maxLoss),
      maxDrawdown,
      sharpeRatio,
      profitFactor,
      expectancy,
      avgHoldingTime,
      bestDay: { date: bestDay.date, pnl: bestDay.profitLoss },
      worstDay: { date: worstDay.date, pnl: worstDay.profitLoss },
    };
  }

  // Calculate daily performance
  calculateDailyPerformance(records?: PredictionRecord[]): DailyPerformance[] {
    const allRecords = records || this.getAllRecords();
    const completedRecords = allRecords.filter((r) => r.actualOutcome !== 'pending');

    const dailyMap = new Map<string, DailyPerformance>();

    completedRecords.forEach((record) => {
      const date = record.timestamp.toISOString().split('T')[0];
      const existing = dailyMap.get(date) || {
        date,
        predictions: 0,
        correct: 0,
        profitLoss: 0,
        winRate: 0,
      };

      existing.predictions++;
      if (record.actualOutcome === 'correct') existing.correct++;
      existing.profitLoss += record.profitLoss || 0;

      dailyMap.set(date, existing);
    });

    // Calculate win rates
    dailyMap.forEach((day) => {
      day.winRate = (day.correct / day.predictions) * 100;
    });

    return Array.from(dailyMap.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  // Take a performance snapshot
  takeSnapshot(parameters: Record<string, any>): PerformanceSnapshot {
    const snapshot: PerformanceSnapshot = {
      timestamp: new Date(),
      metrics: this.calculateMetrics(),
      parameters: { ...parameters },
    };

    this.snapshots.push(snapshot);
    this.saveSnapshots();

    return snapshot;
  }

  // Get snapshots
  getSnapshots(): PerformanceSnapshot[] {
    return [...this.snapshots];
  }

  // Get metrics trend
  getMetricsTrend(
    metricName: keyof PerformanceMetrics,
    days: number = 30
  ): { date: string; value: number }[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return this.snapshots
      .filter((s) => s.timestamp >= cutoff)
      .map((s) => ({
        date: s.timestamp.toISOString().split('T')[0],
        value: s.metrics[metricName] as number,
      }));
  }

  // Get performance by parameter
  getPerformanceByParameter(
    parameterId: string
  ): { value: any; metrics: PerformanceMetrics }[] {
    const groups = new Map<any, PredictionRecord[]>();

    this.getAllRecords().forEach((record) => {
      const paramValue = record.parameters[parameterId];
      if (paramValue === undefined) return;

      const group = groups.get(paramValue) || [];
      group.push(record);
      groups.set(paramValue, group);
    });

    return Array.from(groups.entries()).map(([value, records]) => ({
      value,
      metrics: this.calculateMetrics(records),
    }));
  }

  // Get performance by AI provider
  getPerformanceByProvider(): { provider: string; metrics: PerformanceMetrics }[] {
    const groups = new Map<string, PredictionRecord[]>();

    this.getAllRecords().forEach((record) => {
      if (!record.aiProviders) return;

      record.aiProviders.forEach((provider) => {
        const group = groups.get(provider) || [];
        group.push(record);
        groups.set(provider, group);
      });
    });

    return Array.from(groups.entries()).map(([provider, records]) => ({
      provider,
      metrics: this.calculateMetrics(records),
    }));
  }

  // Clear old records
  clearOldRecords(daysToKeep: number = 90): number {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysToKeep);

    let removedCount = 0;
    this.records.forEach((record, id) => {
      if (record.timestamp < cutoff) {
        this.records.delete(id);
        removedCount++;
      }
    });

    if (removedCount > 0) {
      this.saveRecords();
    }

    return removedCount;
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Helper: Create empty metrics
  private createEmptyMetrics(): PerformanceMetrics {
    return {
      totalPredictions: 0,
      correctPredictions: 0,
      accuracy: 0,
      totalProfitLoss: 0,
      winRate: 0,
      avgWin: 0,
      avgLoss: 0,
      maxWin: 0,
      maxLoss: 0,
      maxDrawdown: 0,
      sharpeRatio: 0,
      profitFactor: 0,
      expectancy: 0,
      avgHoldingTime: 0,
      bestDay: { date: '', pnl: 0 },
      worstDay: { date: '', pnl: 0 },
    };
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let trackerInstance: PerformanceTrackerClass | null = null;

export function getPerformanceTracker(): PerformanceTrackerClass {
  if (!trackerInstance) {
    trackerInstance = new PerformanceTrackerClass();
  }
  return trackerInstance;
}

export { PerformanceTrackerClass };
















