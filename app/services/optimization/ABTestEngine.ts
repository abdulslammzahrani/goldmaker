/**
 * A/B Test Engine
 * محرك اختبار A/B للخوارزميات
 */

import { getParameterManager } from './ParameterManager';

// ============================================================================
// TYPES
// ============================================================================

export interface AlgorithmVariant {
  id: string;
  name: string;
  nameAr: string;
  parameters: Record<string, any>;
}

export interface ABTestMetrics {
  accuracy: number;  // Percentage of correct predictions
  profitLoss: number;  // Total P/L
  sharpeRatio: number;  // Risk-adjusted return
  winRate: number;  // Percentage of winning trades
  avgWin: number;  // Average win amount
  avgLoss: number;  // Average loss amount
  maxDrawdown: number;  // Maximum drawdown
  totalTrades: number;  // Number of trades
}

export interface ABTestResult {
  variantId: string;
  metrics: ABTestMetrics;
  predictions: ABTestPrediction[];
  startTime: Date;
  endTime?: Date;
}

export interface ABTestPrediction {
  timestamp: Date;
  decision: string;
  confidence: number;
  actualOutcome?: 'correct' | 'incorrect' | 'pending';
  profitLoss?: number;
}

export interface ABTest {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  variantA: AlgorithmVariant;
  variantB: AlgorithmVariant;
  trafficSplit: number;  // 0-100, percentage for variant A
  status: 'draft' | 'running' | 'paused' | 'completed' | 'winner_a' | 'winner_b';
  startDate?: Date;
  endDate?: Date;
  resultA?: ABTestResult;
  resultB?: ABTestResult;
  createdAt: Date;
  updatedAt: Date;
}

export interface ABTestConfig {
  minSampleSize: number;
  significanceLevel: number;
  maxDuration: number;  // days
  autoStop: boolean;
}

// ============================================================================
// STORAGE KEY
// ============================================================================

const STORAGE_KEY = 'goldmaker_ab_tests';
const CONFIG_KEY = 'goldmaker_ab_config';

// ============================================================================
// DEFAULT CONFIG
// ============================================================================

const DEFAULT_CONFIG: ABTestConfig = {
  minSampleSize: 30,
  significanceLevel: 0.05,
  maxDuration: 30,
  autoStop: true,
};

// ============================================================================
// A/B TEST ENGINE CLASS
// ============================================================================

class ABTestEngineClass {
  private tests: Map<string, ABTest> = new Map();
  private config: ABTestConfig;
  private activeTestId: string | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.config = { ...DEFAULT_CONFIG, ...this.loadConfig() };
    this.loadTests();
  }

  private loadConfig(): Partial<ABTestConfig> {
    try {
      const saved = localStorage.getItem(CONFIG_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load A/B test config:', e);
    }
    return {};
  }

  private saveConfig(): void {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(this.config));
  }

  private loadTests(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const tests = JSON.parse(saved);
        tests.forEach((test: ABTest) => {
          // Restore dates
          test.createdAt = new Date(test.createdAt);
          test.updatedAt = new Date(test.updatedAt);
          if (test.startDate) test.startDate = new Date(test.startDate);
          if (test.endDate) test.endDate = new Date(test.endDate);
          
          this.tests.set(test.id, test);
          
          if (test.status === 'running') {
            this.activeTestId = test.id;
          }
        });
      }
    } catch (e) {
      console.error('Failed to load A/B tests:', e);
    }
  }

  private saveTests(): void {
    const tests = Array.from(this.tests.values());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
    this.notifyListeners();
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  // Create a new A/B test
  createTest(
    name: string,
    nameAr: string,
    description: string,
    variantA: AlgorithmVariant,
    variantB: AlgorithmVariant,
    trafficSplit: number = 50
  ): ABTest {
    const test: ABTest = {
      id: `ab_${Date.now()}`,
      name,
      nameAr,
      description,
      variantA,
      variantB,
      trafficSplit: Math.max(0, Math.min(100, trafficSplit)),
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tests.set(test.id, test);
    this.saveTests();

    return test;
  }

  // Start an A/B test
  startTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status === 'running') return false;

    // Stop any currently running test
    if (this.activeTestId && this.activeTestId !== id) {
      this.pauseTest(this.activeTestId);
    }

    test.status = 'running';
    test.startDate = new Date();
    test.updatedAt = new Date();
    test.resultA = {
      variantId: test.variantA.id,
      metrics: this.createEmptyMetrics(),
      predictions: [],
      startTime: new Date(),
    };
    test.resultB = {
      variantId: test.variantB.id,
      metrics: this.createEmptyMetrics(),
      predictions: [],
      startTime: new Date(),
    };

    this.activeTestId = id;
    this.saveTests();

    return true;
  }

  // Pause an A/B test
  pauseTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status !== 'running') return false;

    test.status = 'paused';
    test.updatedAt = new Date();

    if (this.activeTestId === id) {
      this.activeTestId = null;
    }

    this.saveTests();
    return true;
  }

  // Resume a paused test
  resumeTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test || test.status !== 'paused') return false;

    // Stop any currently running test
    if (this.activeTestId && this.activeTestId !== id) {
      this.pauseTest(this.activeTestId);
    }

    test.status = 'running';
    test.updatedAt = new Date();
    this.activeTestId = id;

    this.saveTests();
    return true;
  }

  // Complete a test
  completeTest(id: string): boolean {
    const test = this.tests.get(id);
    if (!test) return false;

    test.endDate = new Date();
    test.updatedAt = new Date();

    if (test.resultA && test.resultB) {
      if (test.resultA.endTime === undefined) {
        test.resultA.endTime = new Date();
      }
      if (test.resultB.endTime === undefined) {
        test.resultB.endTime = new Date();
      }
    }

    // Determine winner
    const winner = this.determineWinner(test);
    test.status = winner === 'A' ? 'winner_a' : winner === 'B' ? 'winner_b' : 'completed';

    if (this.activeTestId === id) {
      this.activeTestId = null;
    }

    this.saveTests();
    return true;
  }

  // Delete a test
  deleteTest(id: string): boolean {
    if (this.activeTestId === id) {
      this.activeTestId = null;
    }
    const result = this.tests.delete(id);
    if (result) {
      this.saveTests();
    }
    return result;
  }

  // Record a prediction for the active test
  recordPrediction(
    decision: string,
    confidence: number,
    variantId: 'A' | 'B'
  ): void {
    if (!this.activeTestId) return;

    const test = this.tests.get(this.activeTestId);
    if (!test || test.status !== 'running') return;

    const result = variantId === 'A' ? test.resultA : test.resultB;
    if (!result) return;

    const prediction: ABTestPrediction = {
      timestamp: new Date(),
      decision,
      confidence,
      actualOutcome: 'pending',
    };

    result.predictions.push(prediction);
    this.saveTests();
  }

  // Update prediction outcome
  updatePredictionOutcome(
    testId: string,
    variantId: 'A' | 'B',
    predictionIndex: number,
    outcome: 'correct' | 'incorrect',
    profitLoss: number
  ): void {
    const test = this.tests.get(testId);
    if (!test) return;

    const result = variantId === 'A' ? test.resultA : test.resultB;
    if (!result || !result.predictions[predictionIndex]) return;

    const prediction = result.predictions[predictionIndex];
    prediction.actualOutcome = outcome;
    prediction.profitLoss = profitLoss;

    // Update metrics
    this.recalculateMetrics(result);
    test.updatedAt = new Date();

    // Check for auto-stop
    if (this.config.autoStop && this.shouldAutoStop(test)) {
      this.completeTest(testId);
    } else {
      this.saveTests();
    }
  }

  // Get the variant for current prediction
  getActiveVariant(): { testId: string; variant: 'A' | 'B'; parameters: Record<string, any> } | null {
    if (!this.activeTestId) return null;

    const test = this.tests.get(this.activeTestId);
    if (!test || test.status !== 'running') return null;

    // Randomly select variant based on traffic split
    const random = Math.random() * 100;
    const variant = random < test.trafficSplit ? 'A' : 'B';
    const algorithmVariant = variant === 'A' ? test.variantA : test.variantB;

    return {
      testId: test.id,
      variant,
      parameters: algorithmVariant.parameters,
    };
  }

  // Apply winning variant parameters
  applyWinner(testId: string): boolean {
    const test = this.tests.get(testId);
    if (!test || (test.status !== 'winner_a' && test.status !== 'winner_b')) {
      return false;
    }

    const winner = test.status === 'winner_a' ? test.variantA : test.variantB;
    const paramManager = getParameterManager();
    paramManager.setValues(winner.parameters, 'ab_test');

    return true;
  }

  // Get all tests
  getAllTests(): ABTest[] {
    return Array.from(this.tests.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  // Get a specific test
  getTest(id: string): ABTest | undefined {
    return this.tests.get(id);
  }

  // Get active test
  getActiveTest(): ABTest | null {
    if (!this.activeTestId) return null;
    return this.tests.get(this.activeTestId) || null;
  }

  // Get config
  getConfig(): ABTestConfig {
    return { ...this.config };
  }

  // Update config
  setConfig(config: Partial<ABTestConfig>): void {
    this.config = { ...this.config, ...config };
    this.saveConfig();
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Helper: Create empty metrics
  private createEmptyMetrics(): ABTestMetrics {
    return {
      accuracy: 0,
      profitLoss: 0,
      sharpeRatio: 0,
      winRate: 0,
      avgWin: 0,
      avgLoss: 0,
      maxDrawdown: 0,
      totalTrades: 0,
    };
  }

  // Helper: Recalculate metrics
  private recalculateMetrics(result: ABTestResult): void {
    const completedPredictions = result.predictions.filter(
      (p) => p.actualOutcome !== 'pending'
    );

    if (completedPredictions.length === 0) {
      result.metrics = this.createEmptyMetrics();
      return;
    }

    const correctCount = completedPredictions.filter(
      (p) => p.actualOutcome === 'correct'
    ).length;

    const wins = completedPredictions.filter(
      (p) => p.profitLoss !== undefined && p.profitLoss > 0
    );
    const losses = completedPredictions.filter(
      (p) => p.profitLoss !== undefined && p.profitLoss < 0
    );

    const totalPL = completedPredictions.reduce(
      (sum, p) => sum + (p.profitLoss || 0),
      0
    );

    const avgWin = wins.length > 0
      ? wins.reduce((sum, p) => sum + (p.profitLoss || 0), 0) / wins.length
      : 0;

    const avgLoss = losses.length > 0
      ? Math.abs(losses.reduce((sum, p) => sum + (p.profitLoss || 0), 0) / losses.length)
      : 0;

    // Calculate max drawdown
    let peak = 0;
    let maxDrawdown = 0;
    let cumulative = 0;
    completedPredictions.forEach((p) => {
      cumulative += p.profitLoss || 0;
      if (cumulative > peak) peak = cumulative;
      const drawdown = peak - cumulative;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    // Calculate Sharpe Ratio (simplified)
    const returns = completedPredictions.map((p) => p.profitLoss || 0);
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    const sharpeRatio = stdDev > 0 ? avgReturn / stdDev : 0;

    result.metrics = {
      accuracy: (correctCount / completedPredictions.length) * 100,
      profitLoss: totalPL,
      sharpeRatio,
      winRate: (wins.length / completedPredictions.length) * 100,
      avgWin,
      avgLoss,
      maxDrawdown,
      totalTrades: completedPredictions.length,
    };
  }

  // Helper: Determine winner
  private determineWinner(test: ABTest): 'A' | 'B' | null {
    if (!test.resultA || !test.resultB) return null;

    const metricsA = test.resultA.metrics;
    const metricsB = test.resultB.metrics;

    // Check sample size
    if (
      metricsA.totalTrades < this.config.minSampleSize ||
      metricsB.totalTrades < this.config.minSampleSize
    ) {
      return null;
    }

    // Compare Sharpe Ratios (primary metric)
    if (metricsA.sharpeRatio > metricsB.sharpeRatio * 1.1) return 'A';
    if (metricsB.sharpeRatio > metricsA.sharpeRatio * 1.1) return 'B';

    // If Sharpe is similar, compare accuracy
    if (metricsA.accuracy > metricsB.accuracy + 5) return 'A';
    if (metricsB.accuracy > metricsA.accuracy + 5) return 'B';

    // If still similar, compare P/L
    if (metricsA.profitLoss > metricsB.profitLoss) return 'A';
    if (metricsB.profitLoss > metricsA.profitLoss) return 'B';

    return null;
  }

  // Helper: Check if test should auto-stop
  private shouldAutoStop(test: ABTest): boolean {
    if (!test.startDate) return false;

    // Check duration
    const durationDays = (Date.now() - test.startDate.getTime()) / (1000 * 60 * 60 * 24);
    if (durationDays >= this.config.maxDuration) return true;

    // Check if we have enough samples and a clear winner
    const winner = this.determineWinner(test);
    if (winner && test.resultA && test.resultB) {
      const minTrades = Math.min(
        test.resultA.metrics.totalTrades,
        test.resultB.metrics.totalTrades
      );
      if (minTrades >= this.config.minSampleSize * 2) {
        return true;
      }
    }

    return false;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let engineInstance: ABTestEngineClass | null = null;

export function getABTestEngine(): ABTestEngineClass {
  if (!engineInstance) {
    engineInstance = new ABTestEngineClass();
  }
  return engineInstance;
}

export { ABTestEngineClass };
















