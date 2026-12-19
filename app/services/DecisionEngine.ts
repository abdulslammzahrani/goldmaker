/**
 * Decision Engine
 * محرك القرار الذكي الذي يجمع كل المصادر
 */

import { NewsItem, NewsAnalysisResult } from './NewsAnalysisService';
import { AdvancedRecommendation } from './RecommendationEngine';
import { TechnicalIndicators } from './TechnicalAnalysisService';
import { PatternRecord, getPatternDatabase } from './PatternDatabase';
import { AINewsAnalysis } from './AIAnalysisService';
import { getMLPredictionService } from './ml/MLPredictionService';
import { getFeatureExtractor } from './ml/FeatureExtractor';
import { getSequenceBuilder } from './ml/SequenceBuilder';

export interface Decision {
  id: string;
  action: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  confidence: number; // 0-100
  urgency: 'immediate' | 'soon' | 'when_ready';

  // تفاصيل الصفقة
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  riskRewardRatio: number;

  // الأسباب
  primaryReason: string;
  primaryReasonAr: string;
  supportingFactors: string[];
  supportingFactorsAr: string[];
  risks: string[];
  risksAr: string[];

  // التوقيت
  validFor: number; // بالدقائق
  expectedTimeToTarget: number; // بالدقائق

  // مستوى الثقة من كل مصدر
  newsConfidence: number;
  technicalConfidence: number;
  patternConfidence: number;
  aiConfidence: number;

  // البيانات الداعمة
  relatedNews: NewsItem[];
  relatedPatterns: PatternRecord[];
  technicalIndicators?: TechnicalIndicators;

  // الوقت
  createdAt: Date;
  expiresAt: Date;
}

export interface DecisionInput {
  currentPrice: number;
  newsAnalysis?: {
    averageSentiment: number;
    totalImpact: number;
    highImpactNews: NewsItem[];
    analysisResults: Map<string, NewsAnalysisResult>;
  };
  aiAnalysis?: Map<string, AINewsAnalysis>;
  recommendation?: AdvancedRecommendation;
  technicalIndicators?: TechnicalIndicators;
  patterns?: PatternRecord[];
  marketData?: {
    volatility?: number;
    volume?: number;
    trend?: 'bullish' | 'bearish' | 'neutral';
  };
}

/**
 * محرك القرار
 */
export class DecisionEngine {
  private patternDB: ReturnType<typeof getPatternDatabase>;
  private mlService = getMLPredictionService();
  private featureExtractor = getFeatureExtractor();
  private sequenceBuilder = getSequenceBuilder(60);

  constructor() {
    this.patternDB = getPatternDatabase();
  }

  /**
   * حفظ القرار للتدريب على ML
   */
  private async saveDecisionForML(decision: Decision, input: DecisionInput): Promise<void> {
    try {
      // Extract features
      const features = this.featureExtractor.extractFeatures(
        input.currentPrice,
        input.technicalIndicators,
        input.newsAnalysis,
        input.marketData
      );

      // Build time sequence (if historical data available)
      // Note: This would need historical data passed to DecisionInput
      const timeSequence: any[] = [];

      await this.mlService.saveDecisionForTraining(decision, features, timeSequence);
    } catch (error) {
      // Silent fail - don't break decision generation
      console.warn('Failed to save decision for ML:', error);
    }
  }

  /**
   * توليد قرار
   */
  async generateDecision(input: DecisionInput): Promise<Decision> {
    const {
      currentPrice,
      newsAnalysis,
      aiAnalysis,
      recommendation,
      technicalIndicators,
      patterns,
      marketData,
    } = input;

    // Calculate confidence from each source
    const newsConfidence = this.calculateNewsConfidence(newsAnalysis, aiAnalysis);
    const technicalConfidence = this.calculateTechnicalConfidence(technicalIndicators);
    const patternConfidence = this.calculatePatternConfidence(patterns);
    const aiConfidence = this.calculateAIConfidence(aiAnalysis);

    // Weighted average confidence
    const weights = {
      news: 0.35,
      technical: 0.25,
      pattern: 0.25,
      ai: 0.15,
    };

    const overallConfidence =
      newsConfidence * weights.news +
      technicalConfidence * weights.technical +
      patternConfidence * weights.pattern +
      aiConfidence * weights.ai;

    // Determine action
    let action: Decision['action'] = 'HOLD';
    let urgency: Decision['urgency'] = 'when_ready';

    // Use recommendation if available
    if (recommendation && recommendation.action !== 'HOLD') {
      action = recommendation.action;
    } else {
      // Determine from analysis
      if (newsAnalysis) {
        const sentiment = newsAnalysis.averageSentiment;
        const impact = newsAnalysis.totalImpact;

        if (sentiment > 75 && impact > 20) {
          action = 'STRONG_BUY';
          urgency = 'immediate';
        } else if (sentiment > 65 && impact > 10) {
          action = 'BUY';
          urgency = 'soon';
        } else if (sentiment < 25 && impact < -20) {
          action = 'STRONG_SELL';
          urgency = 'immediate';
        } else if (sentiment < 35 && impact < -10) {
          action = 'SELL';
          urgency = 'soon';
        }
      }
    }

    // Calculate entry, target, stop loss
    const { entryPrice, targetPrice, stopLoss, riskRewardRatio } = this.calculateTradeLevels(
      currentPrice,
      action,
      technicalIndicators,
      newsAnalysis
    );

    // Generate reasons
    const { primaryReason, primaryReasonAr, supportingFactors, supportingFactorsAr, risks, risksAr } =
      this.generateReasons(action, newsAnalysis, technicalIndicators, patterns, aiAnalysis);

    // Calculate timing
    const { validFor, expectedTimeToTarget } = this.calculateTiming(action, newsAnalysis, patterns);

    // Get related news and patterns
    const relatedNews = newsAnalysis?.highImpactNews || [];
    const relatedPatterns = patterns || [];

    const decision: Decision = {
      id: `decision-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      action,
      confidence: Math.round(overallConfidence),
      urgency,
      entryPrice,
      targetPrice,
      stopLoss,
      riskRewardRatio,
      primaryReason,
      primaryReasonAr,
      supportingFactors,
      supportingFactorsAr,
      risks,
      risksAr,
      validFor,
      expectedTimeToTarget,
      newsConfidence: Math.round(newsConfidence),
      technicalConfidence: Math.round(technicalConfidence),
      patternConfidence: Math.round(patternConfidence),
      aiConfidence: Math.round(aiConfidence),
      relatedNews,
      relatedPatterns,
      technicalIndicators,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + validFor * 60 * 1000),
    };

    // Save decision for ML training (async, don't wait)
    this.saveDecisionForML(decision, input).catch(error => {
      console.warn('Failed to save decision for ML training:', error);
    });

    return decision;
  }

  /**
   * حساب الثقة من الأخبار
   */
  private calculateNewsConfidence(
    newsAnalysis?: DecisionInput['newsAnalysis'],
    aiAnalysis?: Map<string, AINewsAnalysis>
  ): number {
    if (!newsAnalysis) return 50;

    let confidence = 50;

    // Base confidence from sentiment
    const sentiment = newsAnalysis.averageSentiment;
    if (sentiment > 70 || sentiment < 30) {
      confidence += 20;
    } else if (sentiment > 60 || sentiment < 40) {
      confidence += 10;
    }

    // Impact confidence
    const impact = Math.abs(newsAnalysis.totalImpact);
    if (impact > 20) {
      confidence += 20;
    } else if (impact > 10) {
      confidence += 10;
    }

    // High impact news count
    if (newsAnalysis.highImpactNews.length >= 3) {
      confidence += 15;
    } else if (newsAnalysis.highImpactNews.length >= 1) {
      confidence += 8;
    }

    // AI analysis confidence
    if (aiAnalysis && aiAnalysis.size > 0) {
      const avgAIConfidence =
        Array.from(aiAnalysis.values()).reduce((sum, ai) => sum + ai.confidence, 0) / aiAnalysis.size;
      confidence = (confidence + avgAIConfidence) / 2;
    }

    return Math.min(100, confidence);
  }

  /**
   * حساب الثقة من المؤشرات الفنية
   */
  private calculateTechnicalConfidence(indicators?: TechnicalIndicators): number {
    if (!indicators) return 50;

    let confidence = 50;

    // Trend confidence
    if (indicators.trend === 'bullish' || indicators.trend === 'bearish') {
      confidence += 15;
    }

    // RSI confidence
    if (indicators.rsi) {
      if (indicators.rsi < 30 || indicators.rsi > 70) {
        confidence += 10; // Strong signal
      }
    }

    // MACD confidence
    if (indicators.macd) {
      if (indicators.macd.histogram > 0 && indicators.macd.macd > indicators.macd.signal) {
        confidence += 10;
      } else if (indicators.macd.histogram < 0 && indicators.macd.macd < indicators.macd.signal) {
        confidence += 10;
      }
    }

    // SMA confidence
    if (indicators.sma?.sma20 && indicators.sma?.sma50) {
      const smaDiff = Math.abs(indicators.sma.sma20 - indicators.sma.sma50);
      if (smaDiff > 10) {
        confidence += 10; // Strong trend
      }
    }

    return Math.min(100, confidence);
  }

  /**
   * حساب الثقة من الأنماط
   */
  private calculatePatternConfidence(patterns?: PatternRecord[]): number {
    if (!patterns || patterns.length === 0) return 50;

    // Average accuracy of matched patterns
    const verifiedPatterns = patterns.filter((p) => p.accuracy !== undefined);
    if (verifiedPatterns.length === 0) return 50;

    const avgAccuracy =
      verifiedPatterns.reduce((sum, p) => sum + (p.accuracy || 0), 0) / verifiedPatterns.length;

    // Weight by sample size
    const avgSampleSize = verifiedPatterns.reduce((sum, p) => {
      // Estimate sample size from pattern (if available)
      return sum + 1;
    }, 0);

    let confidence = avgAccuracy;
    if (avgSampleSize > 50) {
      confidence += 10; // High sample size = more reliable
    }

    return Math.min(100, confidence);
  }

  /**
   * حساب الثقة من AI
   */
  private calculateAIConfidence(aiAnalysis?: Map<string, AINewsAnalysis>): number {
    if (!aiAnalysis || aiAnalysis.size === 0) return 50;

    const avgConfidence =
      Array.from(aiAnalysis.values()).reduce((sum, ai) => sum + ai.confidence, 0) / aiAnalysis.size;

    return Math.min(100, avgConfidence);
  }

  /**
   * حساب مستويات التداول
   */
  private calculateTradeLevels(
    currentPrice: number,
    action: Decision['action'],
    indicators?: TechnicalIndicators,
    newsAnalysis?: DecisionInput['newsAnalysis']
  ): {
    entryPrice: number;
    targetPrice: number;
    stopLoss: number;
    riskRewardRatio: number;
  } {
    let entryPrice = currentPrice;
    let targetPrice = currentPrice;
    let stopLoss = currentPrice;

    if (action === 'BUY' || action === 'STRONG_BUY') {
      entryPrice = currentPrice;

      // Target based on technical levels or news impact
      if (indicators?.supportResistance?.resistance && indicators.supportResistance.resistance.length > 0) {
        targetPrice = indicators.supportResistance.resistance[0];
      } else if (newsAnalysis) {
        const impact = newsAnalysis.totalImpact;
        targetPrice = currentPrice + Math.abs(impact) * (action === 'STRONG_BUY' ? 1.5 : 1.0);
      } else {
        targetPrice = currentPrice * (action === 'STRONG_BUY' ? 1.03 : 1.02);
      }

      // Stop loss
      if (indicators?.supportResistance?.support && indicators.supportResistance.support.length > 0) {
        stopLoss = indicators.supportResistance.support[0];
      } else {
        stopLoss = currentPrice * 0.99;
      }
    } else if (action === 'SELL' || action === 'STRONG_SELL') {
      entryPrice = currentPrice;

      // Target
      if (indicators?.supportResistance?.support && indicators.supportResistance.support.length > 0) {
        targetPrice = indicators.supportResistance.support[0];
      } else if (newsAnalysis) {
        const impact = newsAnalysis.totalImpact;
        targetPrice = currentPrice - Math.abs(impact) * (action === 'STRONG_SELL' ? 1.5 : 1.0);
      } else {
        targetPrice = currentPrice * (action === 'STRONG_SELL' ? 0.97 : 0.98);
      }

      // Stop loss
      if (indicators?.supportResistance?.resistance && indicators.supportResistance.resistance.length > 0) {
        stopLoss = indicators.supportResistance.resistance[0];
      } else {
        stopLoss = currentPrice * 1.01;
      }
    }

    // Calculate risk/reward ratio
    const risk = Math.abs(entryPrice - stopLoss);
    const reward = Math.abs(targetPrice - entryPrice);
    const riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

    return {
      entryPrice: Math.round(entryPrice * 100) / 100,
      targetPrice: Math.round(targetPrice * 100) / 100,
      stopLoss: Math.round(stopLoss * 100) / 100,
      riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
    };
  }

  /**
   * توليد الأسباب
   */
  private generateReasons(
    action: Decision['action'],
    newsAnalysis?: DecisionInput['newsAnalysis'],
    indicators?: TechnicalIndicators,
    patterns?: PatternRecord[],
    aiAnalysis?: Map<string, AINewsAnalysis>
  ): {
    primaryReason: string;
    primaryReasonAr: string;
    supportingFactors: string[];
    supportingFactorsAr: string[];
    risks: string[];
    risksAr: string[];
  } {
    const supportingFactors: string[] = [];
    const supportingFactorsAr: string[] = [];
    const risks: string[] = [];
    const risksAr: string[] = [];

    // News factors
    if (newsAnalysis) {
      if (newsAnalysis.averageSentiment > 70) {
        supportingFactors.push(`Strong bullish sentiment (${newsAnalysis.averageSentiment}%)`);
        supportingFactorsAr.push(`مشاعر صعودية قوية (${newsAnalysis.averageSentiment}%)`);
      } else if (newsAnalysis.averageSentiment < 30) {
        supportingFactors.push(`Strong bearish sentiment (${newsAnalysis.averageSentiment}%)`);
        supportingFactorsAr.push(`مشاعر هبوطية قوية (${newsAnalysis.averageSentiment}%)`);
      }

      if (Math.abs(newsAnalysis.totalImpact) > 15) {
        supportingFactors.push(`High news impact: $${newsAnalysis.totalImpact.toFixed(2)}`);
        supportingFactorsAr.push(`تأثير عالي للأخبار: $${newsAnalysis.totalImpact.toFixed(2)}`);
      }

      if (newsAnalysis.highImpactNews.length > 2) {
        risks.push('Multiple high-impact news events - increased volatility');
        risksAr.push('عدة أخبار عالية التأثير - تقلبات متوقعة');
      }
    }

    // Technical factors
    if (indicators) {
      if (indicators.trend === 'bullish') {
        supportingFactors.push('Bullish technical trend');
        supportingFactorsAr.push('اتجاه فني صعودي');
      } else if (indicators.trend === 'bearish') {
        supportingFactors.push('Bearish technical trend');
        supportingFactorsAr.push('اتجاه فني هبوطي');
      }

      if (indicators.rsi && (indicators.rsi < 30 || indicators.rsi > 70)) {
        supportingFactors.push(`RSI indicates ${indicators.rsi < 30 ? 'oversold' : 'overbought'} conditions`);
        supportingFactorsAr.push(`RSI يشير إلى ${indicators.rsi < 30 ? 'مفرط البيع' : 'مفرط الشراء'}`);
      }
    }

    // Pattern factors
    if (patterns && patterns.length > 0) {
      const avgAccuracy = patterns.reduce((sum, p) => sum + (p.accuracy || 0), 0) / patterns.length;
      supportingFactors.push(`${patterns.length} matching historical patterns (avg accuracy: ${avgAccuracy.toFixed(0)}%)`);
      supportingFactorsAr.push(`${patterns.length} نمط تاريخي متطابق (متوسط الدقة: ${avgAccuracy.toFixed(0)}%)`);
    }

    // AI factors
    if (aiAnalysis && aiAnalysis.size > 0) {
      const aiReasons = Array.from(aiAnalysis.values())
        .map((ai) => ai.reasoning)
        .slice(0, 2);
      supportingFactors.push(...aiReasons);
    }

    // Primary reason
    let primaryReason = 'Analysis suggests holding position';
    let primaryReasonAr = 'التحليل يقترح الاحتفاظ بالمركز';

    if (action === 'STRONG_BUY' || action === 'BUY') {
      primaryReason = newsAnalysis
        ? `Strong bullish signals from news (${newsAnalysis.averageSentiment}% sentiment, $${newsAnalysis.totalImpact.toFixed(2)} impact)`
        : 'Bullish technical and pattern signals';
      primaryReasonAr = newsAnalysis
        ? `إشارات صعودية قوية من الأخبار (${newsAnalysis.averageSentiment}% مشاعر، $${newsAnalysis.totalImpact.toFixed(2)} تأثير)`
        : 'إشارات فنية وأنماط صعودية';
    } else if (action === 'STRONG_SELL' || action === 'SELL') {
      primaryReason = newsAnalysis
        ? `Strong bearish signals from news (${newsAnalysis.averageSentiment}% sentiment, $${newsAnalysis.totalImpact.toFixed(2)} impact)`
        : 'Bearish technical and pattern signals';
      primaryReasonAr = newsAnalysis
        ? `إشارات هبوطية قوية من الأخبار (${newsAnalysis.averageSentiment}% مشاعر، $${newsAnalysis.totalImpact.toFixed(2)} تأثير)`
        : 'إشارات فنية وأنماط هبوطية';
    }

    return {
      primaryReason,
      primaryReasonAr,
      supportingFactors,
      supportingFactorsAr,
      risks,
      risksAr,
    };
  }

  /**
   * حساب التوقيت
   */
  private calculateTiming(
    action: Decision['action'],
    newsAnalysis?: DecisionInput['newsAnalysis'],
    patterns?: PatternRecord[]
  ): {
    validFor: number;
    expectedTimeToTarget: number;
  } {
    let validFor = 240; // 4 hours default
    let expectedTimeToTarget = 60; // 1 hour default

    // Adjust based on action urgency
    if (action === 'STRONG_BUY' || action === 'STRONG_SELL') {
      validFor = 60; // 1 hour for strong signals
      expectedTimeToTarget = 30; // 30 minutes
    } else if (action === 'BUY' || action === 'SELL') {
      validFor = 120; // 2 hours
      expectedTimeToTarget = 60; // 1 hour
    }

    // Adjust based on news impact
    if (newsAnalysis) {
      const impact = Math.abs(newsAnalysis.totalImpact);
      if (impact > 20) {
        validFor = 60; // High impact = shorter validity
        expectedTimeToTarget = 30;
      }
    }

    // Adjust based on patterns
    if (patterns && patterns.length > 0) {
      const avgTimeToImpact =
        patterns.reduce((sum, p) => sum + (p.predictedTimeToImpact || 60), 0) / patterns.length;
      expectedTimeToTarget = Math.round(avgTimeToImpact);
    }

    return {
      validFor,
      expectedTimeToTarget,
    };
  }
}

// Singleton instance
let decisionEngineInstance: DecisionEngine | null = null;

/**
 * الحصول على instance محرك القرار
 */
export function getDecisionEngine(): DecisionEngine {
  if (!decisionEngineInstance) {
    decisionEngineInstance = new DecisionEngine();
  }
  return decisionEngineInstance;
}





