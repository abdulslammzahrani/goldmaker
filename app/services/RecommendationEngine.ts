/**
 * Recommendation Engine
 * محرك التوصيات المتقدم الذي يجمع كل البيانات
 */

import { NewsItem, NewsAnalysisResult } from './NewsAnalysisService';
import { TechnicalSignal, TechnicalIndicators } from './TechnicalAnalysisService';
import { AgentVote, ConsensusResult } from './AgentOrchestrator';

export interface AdvancedRecommendation {
  // القرار الأساسي
  action: 'BUY' | 'SELL' | 'HOLD' | 'STRONG_BUY' | 'STRONG_SELL';
  confidence: number; // 0-100
  
  // تفاصيل الصفقة
  entryPrice: number;
  targetPrice: number;
  stopLoss: number;
  riskRewardRatio: number;
  
  // التوقيت
  timeFrame: '15m' | '1h' | '4h' | '1d';
  validUntil: Date;
  
  // التحليل
  reasons: string[];
  reasonsAr: string[];
  supportingNews: NewsItem[];
  technicalSignals: TechnicalSignal[];
  agentVotes: AgentVote[];
  
  // المخاطر
  riskLevel: 'low' | 'medium' | 'high' | 'extreme';
  warnings: string[];
  warningsAr: string[];
  
  // معلومات إضافية
  issuedAt: Date;
  id: string;
}

export interface RecommendationInput {
  currentPrice: number;
  newsAnalysis?: {
    averageSentiment: number;
    totalImpact: number;
    highImpactNews: NewsItem[];
  };
  technicalIndicators?: TechnicalIndicators;
  technicalSignals?: TechnicalSignal[];
  consensus?: ConsensusResult;
  marketData?: {
    volume: number;
    volatility: number;
    trend: 'bullish' | 'bearish' | 'neutral';
  };
}

/**
 * توليد توصية متقدمة
 */
export function generateRecommendation(input: RecommendationInput): AdvancedRecommendation {
  const {
    currentPrice,
    newsAnalysis,
    technicalIndicators,
    technicalSignals = [],
    consensus,
    marketData,
  } = input;

  // Determine base action from consensus
  let action: AdvancedRecommendation['action'] = 'HOLD';
  let confidence = 50;
  const reasons: string[] = [];
  const reasonsAr: string[] = [];
  const warnings: string[] = [];
  const warningsAr: string[] = [];

  // Use consensus if available
  if (consensus) {
    action = consensus.finalDecision;
    confidence = consensus.confidence;
    reasons.push(consensus.reasoning);
    reasonsAr.push(consensus.reasoningAr);
  }

  // Adjust based on news analysis
  if (newsAnalysis) {
    if (newsAnalysis.averageSentiment > 75 && newsAnalysis.totalImpact > 15) {
      if (action === 'BUY') action = 'STRONG_BUY';
      confidence = Math.min(95, confidence + 10);
      reasons.push(`Very positive sentiment (${newsAnalysis.averageSentiment}%) with high impact (+$${newsAnalysis.totalImpact.toFixed(2)})`);
      reasonsAr.push(`مشاعر إيجابية جداً (${newsAnalysis.averageSentiment}%) مع تأثير عالي (+$${newsAnalysis.totalImpact.toFixed(2)})`);
    } else if (newsAnalysis.averageSentiment < 25 && newsAnalysis.totalImpact < -15) {
      if (action === 'SELL') action = 'STRONG_SELL';
      confidence = Math.min(95, confidence + 10);
      reasons.push(`Very negative sentiment (${newsAnalysis.averageSentiment}%) with high impact ($${newsAnalysis.totalImpact.toFixed(2)})`);
      reasonsAr.push(`مشاعر سلبية جداً (${newsAnalysis.averageSentiment}%) مع تأثير عالي ($${newsAnalysis.totalImpact.toFixed(2)})`);
    }

    if (newsAnalysis.highImpactNews.length > 3) {
      warnings.push('Multiple high-impact news events - increased volatility expected');
      warningsAr.push('عدة أخبار عالية التأثير - تقلبات متوقعة');
    }
  }

  // Adjust based on technical signals
  if (technicalSignals.length > 0) {
    const buySignals = technicalSignals.filter(s => s.type === 'buy');
    const sellSignals = technicalSignals.filter(s => s.type === 'sell');
    const strongSignals = technicalSignals.filter(s => s.strength === 'strong' || s.strength === 'very_strong');

    if (buySignals.length > sellSignals.length && strongSignals.length > 0) {
      if (action === 'HOLD' && buySignals.length >= 2) action = 'BUY';
      if (action === 'BUY' && buySignals.length >= 3) action = 'STRONG_BUY';
      confidence = Math.min(95, confidence + buySignals.length * 5);
      reasons.push(`${buySignals.length} technical buy signals detected`);
      reasonsAr.push(`تم اكتشاف ${buySignals.length} إشارة فنية للشراء`);
    } else if (sellSignals.length > buySignals.length && strongSignals.length > 0) {
      if (action === 'HOLD' && sellSignals.length >= 2) action = 'SELL';
      if (action === 'SELL' && sellSignals.length >= 3) action = 'STRONG_SELL';
      confidence = Math.min(95, confidence + sellSignals.length * 5);
      reasons.push(`${sellSignals.length} technical sell signals detected`);
      reasonsAr.push(`تم اكتشاف ${sellSignals.length} إشارة فنية للبيع`);
    }
  }

  // Calculate entry, target, and stop loss
  let entryPrice = currentPrice;
  let targetPrice = currentPrice;
  let stopLoss = currentPrice;
  let riskRewardRatio = 1;

  if (action === 'BUY' || action === 'STRONG_BUY') {
    entryPrice = currentPrice;
    
    // Calculate target based on technical levels or default
    if (technicalIndicators?.supportResistance?.resistance && technicalIndicators.supportResistance.resistance.length > 0) {
      targetPrice = technicalIndicators.supportResistance.resistance[0];
    } else {
      // Default: 2% target for BUY, 3% for STRONG_BUY
      const targetPercent = action === 'STRONG_BUY' ? 0.03 : 0.02;
      targetPrice = currentPrice * (1 + targetPercent);
    }

    // Stop loss: 1% below entry or support level
    if (technicalIndicators?.supportResistance?.support && technicalIndicators.supportResistance.support.length > 0) {
      stopLoss = technicalIndicators.supportResistance.support[0];
    } else {
      stopLoss = currentPrice * 0.99;
    }

    const risk = entryPrice - stopLoss;
    const reward = targetPrice - entryPrice;
    riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;
  } else if (action === 'SELL' || action === 'STRONG_SELL') {
    entryPrice = currentPrice;
    
    // Calculate target based on technical levels or default
    if (technicalIndicators?.supportResistance?.support && technicalIndicators.supportResistance.support.length > 0) {
      targetPrice = technicalIndicators.supportResistance.support[0];
    } else {
      // Default: 2% target for SELL, 3% for STRONG_SELL
      const targetPercent = action === 'STRONG_SELL' ? 0.03 : 0.02;
      targetPrice = currentPrice * (1 - targetPercent);
    }

    // Stop loss: 1% above entry or resistance level
    if (technicalIndicators?.supportResistance?.resistance && technicalIndicators.supportResistance.resistance.length > 0) {
      stopLoss = technicalIndicators.supportResistance.resistance[0];
    } else {
      stopLoss = currentPrice * 1.01;
    }

    const risk = stopLoss - entryPrice;
    const reward = entryPrice - targetPrice;
    riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;
  }

  // Determine time frame
  let timeFrame: AdvancedRecommendation['timeFrame'] = '4h';
  if (newsAnalysis && newsAnalysis.highImpactNews.length > 0) {
    timeFrame = '1h'; // Shorter time frame for high-impact news
  } else if (technicalSignals.some(s => s.strength === 'very_strong')) {
    timeFrame = '15m'; // Very short for strong signals
  } else if (action === 'STRONG_BUY' || action === 'STRONG_SELL') {
    timeFrame = '1h';
  }

  // Calculate valid until (default: 4 hours)
  const validUntil = new Date();
  const hoursToAdd = timeFrame === '15m' ? 0.25 : timeFrame === '1h' ? 1 : timeFrame === '4h' ? 4 : 24;
  validUntil.setHours(validUntil.getHours() + hoursToAdd);

  // Determine risk level
  let riskLevel: AdvancedRecommendation['riskLevel'] = 'medium';
  
  if (marketData) {
    if (marketData.volatility > 0.03 || newsAnalysis?.highImpactNews.length || 0 > 2) {
      riskLevel = 'high';
    } else if (marketData.volatility < 0.01 && (newsAnalysis?.highImpactNews.length || 0) === 0) {
      riskLevel = 'low';
    }
  }

  if (confidence < 60) {
    riskLevel = 'high';
    warnings.push('Low confidence recommendation - use caution');
    warningsAr.push('توصية بثقة منخفضة - استخدم الحذر');
  }

  if (riskRewardRatio < 1.5) {
    riskLevel = riskLevel === 'low' ? 'medium' : 'high';
    warnings.push('Low risk/reward ratio');
    warningsAr.push('نسبة مخاطر/مكاسب منخفضة');
  }

  if (riskLevel === 'high') {
    warnings.push('High risk trade - consider smaller position size');
    warningsAr.push('صفقة عالية المخاطر - فكر في حجم مركز أصغر');
  }

  return {
    action,
    confidence: Math.round(confidence),
    entryPrice: Math.round(entryPrice * 100) / 100,
    targetPrice: Math.round(targetPrice * 100) / 100,
    stopLoss: Math.round(stopLoss * 100) / 100,
    riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
    timeFrame,
    validUntil,
    reasons,
    reasonsAr,
    supportingNews: newsAnalysis?.highImpactNews || [],
    technicalSignals,
    agentVotes: consensus?.agentVotes || [],
    riskLevel,
    warnings,
    warningsAr,
    issuedAt: new Date(),
    id: `rec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  };
}

/**
 * التحقق من صحة التوصية
 */
export function validateRecommendation(recommendation: AdvancedRecommendation): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (recommendation.confidence < 50) {
    errors.push('Confidence too low');
  }

  if (recommendation.riskRewardRatio < 1) {
    errors.push('Risk/reward ratio must be at least 1:1');
  }

  if (recommendation.action === 'BUY' || recommendation.action === 'STRONG_BUY') {
    if (recommendation.targetPrice <= recommendation.entryPrice) {
      errors.push('Target price must be above entry price for buy recommendations');
    }
    if (recommendation.stopLoss >= recommendation.entryPrice) {
      errors.push('Stop loss must be below entry price for buy recommendations');
    }
  } else if (recommendation.action === 'SELL' || recommendation.action === 'STRONG_SELL') {
    if (recommendation.targetPrice >= recommendation.entryPrice) {
      errors.push('Target price must be below entry price for sell recommendations');
    }
    if (recommendation.stopLoss <= recommendation.entryPrice) {
      errors.push('Stop loss must be above entry price for sell recommendations');
    }
  }

  if (recommendation.validUntil < new Date()) {
    errors.push('Recommendation has expired');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

