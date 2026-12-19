/**
 * Auto-Optimizer
 * التحسين التلقائي للمعاملات بناءً على الأداء
 */

import { getParameterManager, ParameterDefinition } from './ParameterManager';
import { getPerformanceTracker, PerformanceMetrics } from './PerformanceTracker';

// ============================================================================
// TYPES
// ============================================================================

export interface OptimizationRun {
  id: string;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed';
  parameterId: string;
  parameterName: string;
  originalValue: any;
  testedValues: { value: any; metrics: PerformanceMetrics }[];
  bestValue?: any;
  improvement?: number;
  error?: string;
}

export interface OptimizationConfig {
  enabled: boolean;
  minSampleSize: number;
  optimizationInterval: number;  // hours
  maxIterationsPerParam: number;
  improvementThreshold: number;  // percentage
  targetMetric: keyof PerformanceMetrics;
  parametersToOptimize: string[];
}

export interface OptimizationSuggestion {
  parameterId: string;
  parameterName: string;
  parameterNameAr: string;
  currentValue: any;
  suggestedValue: any;
  expectedImprovement: number;
  confidence: number;
  reason: string;
  reasonAr: string;
}

// ============================================================================
// STORAGE KEY
// ============================================================================

const CONFIG_KEY = 'goldmaker_auto_optimizer_config';
const RUNS_KEY = 'goldmaker_optimization_runs';

// ============================================================================
// DEFAULT CONFIG
// ============================================================================

const DEFAULT_CONFIG: OptimizationConfig = {
  enabled: false,
  minSampleSize: 50,
  optimizationInterval: 24,
  maxIterationsPerParam: 10,
  improvementThreshold: 5,
  targetMetric: 'sharpeRatio',
  parametersToOptimize: [
    'norm_window_size',
    'norm_zscore_threshold',
    'sentiment_confidence_threshold',
    'quant_volume_threshold',
    'alpha_strong_buy_threshold',
    'sizing_volatility_target',
  ],
};

// ============================================================================
// AUTO-OPTIMIZER CLASS
// ============================================================================

class AutoOptimizerClass {
  private config: OptimizationConfig;
  private runs: OptimizationRun[] = [];
  private isOptimizing: boolean = false;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.config = { ...DEFAULT_CONFIG, ...this.loadConfig() };
    this.loadRuns();
  }

  private loadConfig(): Partial<OptimizationConfig> {
    try {
      const saved = localStorage.getItem(CONFIG_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load optimizer config:', e);
    }
    return {};
  }

  private saveConfig(): void {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(this.config));
  }

  private loadRuns(): void {
    try {
      const saved = localStorage.getItem(RUNS_KEY);
      if (saved) {
        this.runs = JSON.parse(saved).map((r: any) => ({
          ...r,
          startTime: new Date(r.startTime),
          endTime: r.endTime ? new Date(r.endTime) : undefined,
        }));
      }
    } catch (e) {
      console.error('Failed to load optimization runs:', e);
    }
  }

  private saveRuns(): void {
    // Keep last 100 runs
    const trimmed = this.runs.slice(-100);
    localStorage.setItem(RUNS_KEY, JSON.stringify(trimmed));
    this.notifyListeners();
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener());
  }

  // Get config
  getConfig(): OptimizationConfig {
    return { ...this.config };
  }

  // Update config
  setConfig(config: Partial<OptimizationConfig>): void {
    this.config = { ...this.config, ...config };
    this.saveConfig();
    this.notifyListeners();
  }

  // Enable/disable optimization
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
    this.saveConfig();
    this.notifyListeners();
  }

  // Get all runs
  getRuns(): OptimizationRun[] {
    return [...this.runs].sort(
      (a, b) => b.startTime.getTime() - a.startTime.getTime()
    );
  }

  // Get latest run for a parameter
  getLatestRun(parameterId: string): OptimizationRun | undefined {
    return this.runs
      .filter((r) => r.parameterId === parameterId)
      .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())[0];
  }

  // Generate optimization suggestions
  generateSuggestions(): OptimizationSuggestion[] {
    const paramManager = getParameterManager();
    const tracker = getPerformanceTracker();
    const suggestions: OptimizationSuggestion[] = [];

    const metrics = tracker.calculateMetrics();
    if (metrics.totalPredictions < this.config.minSampleSize) {
      return suggestions;
    }

    this.config.parametersToOptimize.forEach((paramId) => {
      const param = paramManager.getParameter(paramId);
      if (!param) return;

      const suggestion = this.analyzeparameter(param, tracker);
      if (suggestion) {
        suggestions.push(suggestion);
      }
    });

    return suggestions.sort((a, b) => b.expectedImprovement - a.expectedImprovement);
  }

  // Analyze a single parameter
  private analyzeparameter(
    param: ParameterDefinition,
    tracker: ReturnType<typeof getPerformanceTracker>
  ): OptimizationSuggestion | null {
    const performanceByValue = tracker.getPerformanceByParameter(param.id);

    if (performanceByValue.length < 2) {
      // Not enough data for comparison
      return null;
    }

    // Find the best performing value
    let bestValue = param.currentValue;
    let bestMetric = this.getMetricValue(
      performanceByValue.find((p) => p.value === param.currentValue)?.metrics
    );

    performanceByValue.forEach((pv) => {
      const metricValue = this.getMetricValue(pv.metrics);
      if (metricValue > bestMetric) {
        bestMetric = metricValue;
        bestValue = pv.value;
      }
    });

    if (bestValue === param.currentValue) {
      return null;
    }

    const currentMetric = this.getMetricValue(
      performanceByValue.find((p) => p.value === param.currentValue)?.metrics
    );

    const improvement = currentMetric > 0
      ? ((bestMetric - currentMetric) / currentMetric) * 100
      : bestMetric * 100;

    if (improvement < this.config.improvementThreshold) {
      return null;
    }

    return {
      parameterId: param.id,
      parameterName: param.name,
      parameterNameAr: param.nameAr,
      currentValue: param.currentValue,
      suggestedValue: bestValue,
      expectedImprovement: improvement,
      confidence: Math.min(95, 50 + performanceByValue.length * 5),
      reason: `Changing ${param.name} from ${param.currentValue} to ${bestValue} could improve ${this.config.targetMetric} by ${improvement.toFixed(1)}%`,
      reasonAr: `تغيير ${param.nameAr} من ${param.currentValue} إلى ${bestValue} قد يحسن ${this.config.targetMetric} بنسبة ${improvement.toFixed(1)}%`,
    };
  }

  // Get the target metric value
  private getMetricValue(metrics?: PerformanceMetrics): number {
    if (!metrics) return 0;
    return metrics[this.config.targetMetric] as number;
  }

  // Run optimization for a specific parameter
  async optimizeParameter(parameterId: string): Promise<OptimizationRun> {
    const paramManager = getParameterManager();
    const tracker = getPerformanceTracker();
    const param = paramManager.getParameter(parameterId);

    if (!param) {
      throw new Error(`Parameter ${parameterId} not found`);
    }

    const run: OptimizationRun = {
      id: `opt_${Date.now()}`,
      startTime: new Date(),
      status: 'running',
      parameterId,
      parameterName: param.nameAr,
      originalValue: param.currentValue,
      testedValues: [],
    };

    this.runs.push(run);
    this.saveRuns();

    try {
      // Generate values to test
      const valuesToTest = this.generateTestValues(param);

      // Get current metrics
      const currentMetrics = tracker.calculateMetrics();
      run.testedValues.push({
        value: param.currentValue,
        metrics: currentMetrics,
      });

      // For now, we use historical data analysis
      // In production, this would run actual predictions with different parameter values
      const performanceByValue = tracker.getPerformanceByParameter(parameterId);
      performanceByValue.forEach((pv) => {
        if (pv.value !== param.currentValue) {
          run.testedValues.push(pv);
        }
      });

      // Find best value
      let bestValue = param.currentValue;
      let bestMetric = this.getMetricValue(currentMetrics);

      run.testedValues.forEach((tv) => {
        const metricValue = this.getMetricValue(tv.metrics);
        if (metricValue > bestMetric) {
          bestMetric = metricValue;
          bestValue = tv.value;
        }
      });

      run.bestValue = bestValue;
      run.improvement = bestMetric > 0
        ? ((bestMetric - this.getMetricValue(currentMetrics)) / this.getMetricValue(currentMetrics)) * 100
        : 0;

      // Apply if improvement is significant
      if (run.improvement >= this.config.improvementThreshold && bestValue !== param.currentValue) {
        paramManager.setValue(parameterId, bestValue, 'auto_optimize');
      }

      run.status = 'completed';
      run.endTime = new Date();
    } catch (error) {
      run.status = 'failed';
      run.error = error instanceof Error ? error.message : 'Unknown error';
      run.endTime = new Date();
    }

    this.saveRuns();
    return run;
  }

  // Generate test values for a parameter
  private generateTestValues(param: ParameterDefinition): any[] {
    if (param.type !== 'number' || param.min === undefined || param.max === undefined) {
      return [];
    }

    const values: number[] = [];
    const step = param.step || (param.max - param.min) / this.config.maxIterationsPerParam;
    const range = param.max - param.min;

    // Generate evenly spaced values
    for (let i = 0; i <= this.config.maxIterationsPerParam; i++) {
      const value = param.min + (range * i) / this.config.maxIterationsPerParam;
      const rounded = Math.round(value / step) * step;
      if (!values.includes(rounded)) {
        values.push(rounded);
      }
    }

    return values;
  }

  // Run full optimization cycle
  async runFullOptimization(): Promise<OptimizationRun[]> {
    if (this.isOptimizing) {
      throw new Error('Optimization already in progress');
    }

    this.isOptimizing = true;
    const runs: OptimizationRun[] = [];

    try {
      for (const parameterId of this.config.parametersToOptimize) {
        const run = await this.optimizeParameter(parameterId);
        runs.push(run);
      }
    } finally {
      this.isOptimizing = false;
    }

    return runs;
  }

  // Apply a suggestion
  applySuggestion(suggestion: OptimizationSuggestion): void {
    const paramManager = getParameterManager();
    paramManager.setValue(suggestion.parameterId, suggestion.suggestedValue, 'auto_optimize');
  }

  // Check if optimization is needed
  shouldOptimize(): boolean {
    if (!this.config.enabled) return false;

    const tracker = getPerformanceTracker();
    const metrics = tracker.calculateMetrics();

    if (metrics.totalPredictions < this.config.minSampleSize) {
      return false;
    }

    // Check if enough time has passed since last optimization
    const lastRun = this.runs[this.runs.length - 1];
    if (lastRun) {
      const hoursSinceLastRun =
        (Date.now() - lastRun.startTime.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLastRun < this.config.optimizationInterval) {
        return false;
      }
    }

    return true;
  }

  // Is currently optimizing
  isRunning(): boolean {
    return this.isOptimizing;
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let optimizerInstance: AutoOptimizerClass | null = null;

export function getAutoOptimizer(): AutoOptimizerClass {
  if (!optimizerInstance) {
    optimizerInstance = new AutoOptimizerClass();
  }
  return optimizerInstance;
}

export { AutoOptimizerClass };
















