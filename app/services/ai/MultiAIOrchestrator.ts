/**
 * Multi-AI Orchestrator
 * منسق التشغيل المتوازي لنماذج AI
 */

import { getAIProviderRegistry } from './AIProviderRegistry';
import { BaseAIProvider, AnalysisInput, AnalysisResult } from './providers/BaseAIProvider';
import { ConsensusEngine, VotingResult, ConsensusConfig, ConsensusMethod } from './ConsensusEngine';

// ============================================================================
// TYPES
// ============================================================================

export interface OrchestrationResult {
  consensus: VotingResult;
  individualResults: AnalysisResult[];
  providersUsed: string[];
  totalExecutionTime: number;
  timestamp: Date;
}

export interface OrchestrationConfig {
  parallelExecution: boolean;
  timeout: number;
  minProviders: number;
  fallbackToSingle: boolean;
  consensusMethod: ConsensusMethod;
}

// ============================================================================
// DEFAULT CONFIG
// ============================================================================

const DEFAULT_CONFIG: OrchestrationConfig = {
  parallelExecution: true,
  timeout: 30000,
  minProviders: 2,
  fallbackToSingle: true,
  consensusMethod: 'majority_voting',
};

// ============================================================================
// STORAGE KEY
// ============================================================================

const STORAGE_KEY = 'goldmaker_orchestrator_config';

// ============================================================================
// ORCHESTRATOR CLASS
// ============================================================================

class MultiAIOrchestratorClass {
  private config: OrchestrationConfig;
  private consensusEngine: ConsensusEngine;
  private executionHistory: OrchestrationResult[] = [];

  constructor(config: Partial<OrchestrationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...this.loadConfig(), ...config };
    this.consensusEngine = new ConsensusEngine({ method: this.config.consensusMethod });
  }

  private loadConfig(): Partial<OrchestrationConfig> {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load orchestrator config:', e);
    }
    return {};
  }

  private saveConfig(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
  }

  /**
   * Run analysis across all active AI providers
   */
  async analyze(input: AnalysisInput): Promise<OrchestrationResult> {
    const startTime = Date.now();
    const registry = getAIProviderRegistry();
    
    // Get active providers
    const activeProviders = await registry.getActiveProviders();
    
    if (activeProviders.length === 0) {
      // No providers available, return empty result
      return this.createEmptyResult(startTime);
    }

    if (activeProviders.length < this.config.minProviders && !this.config.fallbackToSingle) {
      console.warn(`Not enough providers (${activeProviders.length}/${this.config.minProviders})`);
    }

    let results: AnalysisResult[];

    if (this.config.parallelExecution) {
      // Run all providers in parallel
      results = await this.runParallel(activeProviders, input);
    } else {
      // Run providers sequentially
      results = await this.runSequential(activeProviders, input);
    }

    // Run consensus engine
    const consensus = this.consensusEngine.aggregate(results);

    const orchestrationResult: OrchestrationResult = {
      consensus,
      individualResults: results,
      providersUsed: activeProviders.map(p => p.id),
      totalExecutionTime: Date.now() - startTime,
      timestamp: new Date(),
    };

    // Store in history
    this.executionHistory.push(orchestrationResult);
    if (this.executionHistory.length > 100) {
      this.executionHistory.shift(); // Keep last 100
    }

    return orchestrationResult;
  }

  /**
   * Run providers in parallel
   */
  private async runParallel(
    providers: BaseAIProvider[],
    input: AnalysisInput
  ): Promise<AnalysisResult[]> {
    const promises = providers.map(provider =>
      this.runWithTimeout(provider, input)
    );

    return Promise.all(promises);
  }

  /**
   * Run providers sequentially
   */
  private async runSequential(
    providers: BaseAIProvider[],
    input: AnalysisInput
  ): Promise<AnalysisResult[]> {
    const results: AnalysisResult[] = [];

    for (const provider of providers) {
      const result = await this.runWithTimeout(provider, input);
      results.push(result);
    }

    return results;
  }

  /**
   * Run a single provider with timeout
   */
  private async runWithTimeout(
    provider: BaseAIProvider,
    input: AnalysisInput
  ): Promise<AnalysisResult> {
    const startTime = Date.now();

    try {
      const result = await Promise.race([
        provider.analyze(input),
        this.createTimeoutPromise(provider.id, startTime),
      ]);

      return result;
    } catch (error) {
      return {
        providerId: provider.id,
        providerName: provider.name,
        decision: 'HOLD',
        confidence: 0,
        reasoning: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        reasoningAr: `خطأ: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`,
        keyFactors: [],
        executionTime: Date.now() - startTime,
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Create a timeout promise
   */
  private createTimeoutPromise(
    providerId: string,
    startTime: number
  ): Promise<AnalysisResult> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Timeout: ${providerId} did not respond in ${this.config.timeout}ms`));
      }, this.config.timeout);
    });
  }

  /**
   * Create empty result when no providers available
   */
  private createEmptyResult(startTime: number): OrchestrationResult {
    return {
      consensus: {
        decision: 'HOLD',
        votes: {},
        confidence: 0,
        consensusStrength: 'no_consensus',
        dissent: [],
        agreeing: [],
        reasoning: {},
        reasoningAr: {},
        combinedReasoning: 'No AI providers available',
        combinedReasoningAr: 'لا توجد نماذج ذكاء اصطناعي متاحة',
        keyFactors: [],
        executionTime: 0,
        participatingModels: 0,
        timestamp: new Date(),
      },
      individualResults: [],
      providersUsed: [],
      totalExecutionTime: Date.now() - startTime,
      timestamp: new Date(),
    };
  }

  /**
   * Run analysis with specific providers only
   */
  async analyzeWithProviders(
    input: AnalysisInput,
    providerIds: string[]
  ): Promise<OrchestrationResult> {
    const startTime = Date.now();
    const registry = getAIProviderRegistry();
    
    const providers = providerIds
      .map(id => registry.getProvider(id))
      .filter((p): p is BaseAIProvider => p !== undefined && p.isEnabled());

    if (providers.length === 0) {
      return this.createEmptyResult(startTime);
    }

    const results = await this.runParallel(providers, input);
    const consensus = this.consensusEngine.aggregate(results);

    return {
      consensus,
      individualResults: results,
      providersUsed: providers.map(p => p.id),
      totalExecutionTime: Date.now() - startTime,
      timestamp: new Date(),
    };
  }

  /**
   * Get execution history
   */
  getHistory(): OrchestrationResult[] {
    return [...this.executionHistory];
  }

  /**
   * Clear execution history
   */
  clearHistory(): void {
    this.executionHistory = [];
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<OrchestrationConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (config.consensusMethod) {
      this.consensusEngine.setConfig({ method: config.consensusMethod });
    }
    
    this.saveConfig();
  }

  getConfig(): OrchestrationConfig {
    return { ...this.config };
  }

  /**
   * Get consensus engine for direct access
   */
  getConsensusEngine(): ConsensusEngine {
    return this.consensusEngine;
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let orchestratorInstance: MultiAIOrchestratorClass | null = null;

export function getMultiAIOrchestrator(): MultiAIOrchestratorClass {
  if (!orchestratorInstance) {
    orchestratorInstance = new MultiAIOrchestratorClass();
  }
  return orchestratorInstance;
}

export { MultiAIOrchestratorClass };
















