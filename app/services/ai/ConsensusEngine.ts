/**
 * Consensus Engine
 * محرك الإجماع - تصويت الأغلبية
 */

import { AnalysisResult } from './providers/BaseAIProvider';

// ============================================================================
// TYPES
// ============================================================================

export type ConsensusMethod = 'majority_voting' | 'weighted_average' | 'highest_confidence';

export interface VotingResult {
  decision: AnalysisResult['decision'];
  votes: Record<string, number>;
  confidence: number;
  consensusStrength: 'strong' | 'moderate' | 'weak' | 'no_consensus';
  dissent: string[];
  agreeing: string[];
  reasoning: Record<string, string>;
  reasoningAr: Record<string, string>;
  combinedReasoning: string;
  combinedReasoningAr: string;
  keyFactors: string[];
  priceTarget?: number;
  executionTime: number;
  participatingModels: number;
  timestamp: Date;
}

export interface ConsensusConfig {
  method: ConsensusMethod;
  minParticipants: number;
  requireUnanimity: boolean;
  weightByAccuracy: boolean;
  confidenceThreshold: number;
}

// ============================================================================
// DEFAULT CONFIG
// ============================================================================

const DEFAULT_CONFIG: ConsensusConfig = {
  method: 'majority_voting',
  minParticipants: 2,
  requireUnanimity: false,
  weightByAccuracy: false,
  confidenceThreshold: 50,
};

// ============================================================================
// CONSENSUS ENGINE CLASS
// ============================================================================

export class ConsensusEngine {
  private config: ConsensusConfig;

  constructor(config: Partial<ConsensusConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Aggregate results from multiple AI providers
   */
  aggregate(results: AnalysisResult[]): VotingResult {
    const startTime = Date.now();

    // Filter out errored results
    const validResults = results.filter(r => !r.error);

    if (validResults.length === 0) {
      return this.createNoConsensusResult(results, startTime);
    }

    // Use the configured method
    switch (this.config.method) {
      case 'weighted_average':
        return this.weightedAverage(validResults, startTime);
      case 'highest_confidence':
        return this.highestConfidence(validResults, startTime);
      case 'majority_voting':
      default:
        return this.majorityVoting(validResults, startTime);
    }
  }

  /**
   * Majority Voting - الأغلبية تفوز
   */
  private majorityVoting(results: AnalysisResult[], startTime: number): VotingResult {
    // Count votes for each decision
    const votes: Record<string, number> = {};
    const votesByProvider: Record<string, AnalysisResult['decision']> = {};

    results.forEach(result => {
      const decision = result.decision;
      votes[decision] = (votes[decision] || 0) + 1;
      votesByProvider[result.providerId] = decision;
    });

    // Find the winning decision
    let winningDecision: AnalysisResult['decision'] = 'HOLD';
    let maxVotes = 0;

    Object.entries(votes).forEach(([decision, count]) => {
      if (count > maxVotes) {
        maxVotes = count;
        winningDecision = decision as AnalysisResult['decision'];
      }
    });

    // Calculate consensus strength
    const totalVotes = results.length;
    const consensusPercentage = maxVotes / totalVotes;
    const consensusStrength = this.calculateConsensusStrength(consensusPercentage);

    // Find agreeing and dissenting models
    const agreeing = results
      .filter(r => r.decision === winningDecision)
      .map(r => r.providerName);
    const dissent = results
      .filter(r => r.decision !== winningDecision)
      .map(r => r.providerName);

    // Calculate average confidence of agreeing models
    const agreeingResults = results.filter(r => r.decision === winningDecision);
    const avgConfidence = agreeingResults.reduce((sum, r) => sum + r.confidence, 0) / agreeingResults.length;

    // Collect reasoning
    const reasoning: Record<string, string> = {};
    const reasoningAr: Record<string, string> = {};
    results.forEach(r => {
      reasoning[r.providerName] = r.reasoning;
      reasoningAr[r.providerName] = r.reasoningAr;
    });

    // Combine key factors
    const allFactors = results.flatMap(r => r.keyFactors || []);
    const keyFactors = [...new Set(allFactors)].slice(0, 5);

    // Average price target from agreeing models
    const priceTargets = agreeingResults
      .filter(r => r.priceTarget)
      .map(r => r.priceTarget as number);
    const priceTarget = priceTargets.length > 0
      ? priceTargets.reduce((a, b) => a + b, 0) / priceTargets.length
      : undefined;

    return {
      decision: winningDecision,
      votes,
      confidence: avgConfidence,
      consensusStrength,
      dissent,
      agreeing,
      reasoning,
      reasoningAr,
      combinedReasoning: this.combineReasoning(agreeingResults, 'en'),
      combinedReasoningAr: this.combineReasoning(agreeingResults, 'ar'),
      keyFactors,
      priceTarget,
      executionTime: Date.now() - startTime,
      participatingModels: results.length,
      timestamp: new Date(),
    };
  }

  /**
   * Weighted Average - المتوسط المرجح
   */
  private weightedAverage(results: AnalysisResult[], startTime: number): VotingResult {
    // Assign numeric values to decisions
    const decisionValues: Record<AnalysisResult['decision'], number> = {
      'STRONG_BUY': 2,
      'DIP_BUY': 1,
      'HOLD': 0,
      'RALLY_SELL': -1,
      'BIG_SHORT': -2,
      'LIQUIDATE': -3,
    };

    // Calculate weighted average
    let totalWeight = 0;
    let weightedSum = 0;

    results.forEach(result => {
      const weight = result.confidence / 100;
      totalWeight += weight;
      weightedSum += decisionValues[result.decision] * weight;
    });

    const avgValue = totalWeight > 0 ? weightedSum / totalWeight : 0;

    // Convert back to decision
    let winningDecision: AnalysisResult['decision'];
    if (avgValue >= 1.5) winningDecision = 'STRONG_BUY';
    else if (avgValue >= 0.5) winningDecision = 'DIP_BUY';
    else if (avgValue >= -0.5) winningDecision = 'HOLD';
    else if (avgValue >= -1.5) winningDecision = 'RALLY_SELL';
    else winningDecision = 'BIG_SHORT';

    // Count votes
    const votes: Record<string, number> = {};
    results.forEach(r => {
      votes[r.decision] = (votes[r.decision] || 0) + 1;
    });

    const agreeing = results
      .filter(r => r.decision === winningDecision)
      .map(r => r.providerName);
    const dissent = results
      .filter(r => r.decision !== winningDecision)
      .map(r => r.providerName);

    const reasoning: Record<string, string> = {};
    const reasoningAr: Record<string, string> = {};
    results.forEach(r => {
      reasoning[r.providerName] = r.reasoning;
      reasoningAr[r.providerName] = r.reasoningAr;
    });

    const allFactors = results.flatMap(r => r.keyFactors || []);
    const keyFactors = [...new Set(allFactors)].slice(0, 5);

    const avgConfidence = results.reduce((sum, r) => sum + r.confidence, 0) / results.length;

    return {
      decision: winningDecision,
      votes,
      confidence: avgConfidence,
      consensusStrength: this.calculateConsensusStrength(agreeing.length / results.length),
      dissent,
      agreeing,
      reasoning,
      reasoningAr,
      combinedReasoning: this.combineReasoning(results, 'en'),
      combinedReasoningAr: this.combineReasoning(results, 'ar'),
      keyFactors,
      executionTime: Date.now() - startTime,
      participatingModels: results.length,
      timestamp: new Date(),
    };
  }

  /**
   * Highest Confidence - الأعلى ثقة
   */
  private highestConfidence(results: AnalysisResult[], startTime: number): VotingResult {
    // Sort by confidence and pick the highest
    const sorted = [...results].sort((a, b) => b.confidence - a.confidence);
    const winner = sorted[0];

    const votes: Record<string, number> = {};
    results.forEach(r => {
      votes[r.decision] = (votes[r.decision] || 0) + 1;
    });

    const agreeing = results
      .filter(r => r.decision === winner.decision)
      .map(r => r.providerName);
    const dissent = results
      .filter(r => r.decision !== winner.decision)
      .map(r => r.providerName);

    const reasoning: Record<string, string> = {};
    const reasoningAr: Record<string, string> = {};
    results.forEach(r => {
      reasoning[r.providerName] = r.reasoning;
      reasoningAr[r.providerName] = r.reasoningAr;
    });

    return {
      decision: winner.decision,
      votes,
      confidence: winner.confidence,
      consensusStrength: this.calculateConsensusStrength(agreeing.length / results.length),
      dissent,
      agreeing,
      reasoning,
      reasoningAr,
      combinedReasoning: winner.reasoning,
      combinedReasoningAr: winner.reasoningAr,
      keyFactors: winner.keyFactors || [],
      priceTarget: winner.priceTarget,
      executionTime: Date.now() - startTime,
      participatingModels: results.length,
      timestamp: new Date(),
    };
  }

  /**
   * Calculate consensus strength
   */
  private calculateConsensusStrength(percentage: number): VotingResult['consensusStrength'] {
    if (percentage >= 1) return 'strong'; // Unanimous
    if (percentage >= 0.75) return 'strong';
    if (percentage >= 0.5) return 'moderate';
    if (percentage >= 0.33) return 'weak';
    return 'no_consensus';
  }

  /**
   * Combine reasoning from multiple results
   */
  private combineReasoning(results: AnalysisResult[], lang: 'en' | 'ar'): string {
    if (results.length === 0) return '';

    const reasonings = results.map(r => {
      const text = lang === 'ar' ? r.reasoningAr : r.reasoning;
      return `[${r.providerName}]: ${text}`;
    });

    return reasonings.join('\n\n');
  }

  /**
   * Create a no-consensus result
   */
  private createNoConsensusResult(results: AnalysisResult[], startTime: number): VotingResult {
    return {
      decision: 'HOLD',
      votes: {},
      confidence: 0,
      consensusStrength: 'no_consensus',
      dissent: results.map(r => r.providerName),
      agreeing: [],
      reasoning: {},
      reasoningAr: {},
      combinedReasoning: 'No valid results to form consensus',
      combinedReasoningAr: 'لا توجد نتائج صالحة للإجماع',
      keyFactors: [],
      executionTime: Date.now() - startTime,
      participatingModels: 0,
      timestamp: new Date(),
    };
  }

  /**
   * Update config
   */
  setConfig(config: Partial<ConsensusConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): ConsensusConfig {
    return { ...this.config };
  }
}
















