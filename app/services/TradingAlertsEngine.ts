/**
 * Trading Alerts Engine
 * محرك إشعارات التداول الذكي
 * 
 * يجمع التحليل الفني + التنبؤات + المستويات لتوليد إشعارات تداول عملية
 */

import { TechnicalIndicators, TechnicalSignal } from './TechnicalAnalysisService';
import { ChartPredictionResult } from './ml/ChartPredictionService';
import { SRAnalysisResult } from './ml/SmartSRService';
import { SMCAnalysisResult } from './ml/SmartMoneyService';
import { FibonacciAnalysisResult } from './ml/FibonacciService';
import { SmartAlert, ActionSuggestion, getAlertManager, createAlert } from './SmartAlertsSystem';

// ============================================================================
// Types
// ============================================================================

export interface TradingSignal {
  id: string;
  type: 'strong_buy' | 'buy' | 'strong_sell' | 'sell' | 'entry_opportunity' | 'exit_warning';
  confidence: number; // 0-100
  currentPrice: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  
  // المصادر
  sources: {
    technical: boolean;
    prediction: boolean;
    levels: boolean;
  };
  
  // التفاصيل
  technicalSignals: TechnicalSignal[];
  predictionDirection?: 'up' | 'down' | 'neutral';
  predictionConfidence?: number;
  nearLevel?: {
    type: 'support' | 'resistance' | 'fibonacci' | 'order_block';
    price: number;
    distance: number;
  };
  
  // الأسباب
  reasons: string[];
  reasonsAr: string[];
  
  timestamp: Date;
}

export interface TradingAlertsInput {
  currentPrice: number;
  technicalIndicators?: TechnicalIndicators;
  technicalSignals?: TechnicalSignal[];
  prediction?: ChartPredictionResult;
  srAnalysis?: SRAnalysisResult;
  smcAnalysis?: SMCAnalysisResult;
  fibAnalysis?: FibonacciAnalysisResult;
}

// ============================================================================
// Configuration
// ============================================================================

const MIN_CONFIDENCE = 80; // الحد الأدنى للثقة
const MIN_TECHNICAL_SIGNALS = 2; // الحد الأدنى للإشارات الفنية
const LEVEL_PROXIMITY_PERCENT = 0.3; // قرب المستوى (0.3%)

// ============================================================================
// Main Engine
// ============================================================================

/**
 * فحص إشارات التداول
 */
export function checkTradingSignals(input: TradingAlertsInput): TradingSignal | null {
  const { currentPrice, technicalIndicators, technicalSignals, prediction, srAnalysis, smcAnalysis, fibAnalysis } = input;
  
  if (!currentPrice) return null;
  
  const reasons: string[] = [];
  const reasonsAr: string[] = [];
  let confidence = 0;
  let signalType: TradingSignal['type'] | null = null;
  
  const sources = {
    technical: false,
    prediction: false,
    levels: false,
  };
  
  // 1. تحليل الإشارات الفنية
  const buySignals = technicalSignals?.filter(s => s.type === 'buy') || [];
  const sellSignals = technicalSignals?.filter(s => s.type === 'sell') || [];
  const strongBuySignals = buySignals.filter(s => s.strength === 'strong' || s.strength === 'very_strong');
  const strongSellSignals = sellSignals.filter(s => s.strength === 'strong' || s.strength === 'very_strong');
  
  if (strongBuySignals.length >= MIN_TECHNICAL_SIGNALS) {
    sources.technical = true;
    confidence += 30 + (strongBuySignals.length * 5);
    signalType = 'buy';
    reasons.push(`${strongBuySignals.length} strong technical buy signals`);
    reasonsAr.push(`${strongBuySignals.length} إشارات فنية شراء قوية`);
    
    strongBuySignals.forEach(s => {
      reasonsAr.push(`• ${s.descriptionAr}`);
    });
  } else if (strongSellSignals.length >= MIN_TECHNICAL_SIGNALS) {
    sources.technical = true;
    confidence += 30 + (strongSellSignals.length * 5);
    signalType = 'sell';
    reasons.push(`${strongSellSignals.length} strong technical sell signals`);
    reasonsAr.push(`${strongSellSignals.length} إشارات فنية بيع قوية`);
    
    strongSellSignals.forEach(s => {
      reasonsAr.push(`• ${s.descriptionAr}`);
    });
  }
  
  // 2. تحليل التنبؤ
  if (prediction && prediction.overallConfidence >= 70) {
    if (prediction.overallDirection === 'up' && (signalType === 'buy' || signalType === null)) {
      sources.prediction = true;
      confidence += prediction.overallConfidence * 0.4;
      signalType = signalType === 'buy' ? 'strong_buy' : 'buy';
      reasons.push(`Prediction: ${prediction.overallDirection} with ${prediction.overallConfidence}% confidence`);
      reasonsAr.push(`التنبؤ: صعود بثقة ${prediction.overallConfidence}%`);
    } else if (prediction.overallDirection === 'down' && (signalType === 'sell' || signalType === null)) {
      sources.prediction = true;
      confidence += prediction.overallConfidence * 0.4;
      signalType = signalType === 'sell' ? 'strong_sell' : 'sell';
      reasons.push(`Prediction: ${prediction.overallDirection} with ${prediction.overallConfidence}% confidence`);
      reasonsAr.push(`التنبؤ: هبوط بثقة ${prediction.overallConfidence}%`);
    }
  }
  
  // 3. تحليل المستويات (الدعم والمقاومة)
  let nearLevel: TradingSignal['nearLevel'] | undefined;
  
  if (srAnalysis) {
    // قريب من الدعم
    if (srAnalysis.nearestSupport && srAnalysis.nearestSupport.distancePercent < LEVEL_PROXIMITY_PERCENT) {
      sources.levels = true;
      nearLevel = {
        type: 'support',
        price: srAnalysis.nearestSupport.zone.priceLevel,
        distance: srAnalysis.nearestSupport.distancePercent,
      };
      
      if (signalType === 'buy' || signalType === 'strong_buy' || signalType === null) {
        confidence += 15;
        signalType = signalType || 'entry_opportunity';
        reasons.push(`Near support at $${nearLevel.price.toFixed(2)}`);
        reasonsAr.push(`قريب من الدعم عند $${nearLevel.price.toFixed(2)}`);
      }
    }
    
    // قريب من المقاومة
    if (srAnalysis.nearestResistance && srAnalysis.nearestResistance.distancePercent < LEVEL_PROXIMITY_PERCENT) {
      sources.levels = true;
      nearLevel = {
        type: 'resistance',
        price: srAnalysis.nearestResistance.zone.priceLevel,
        distance: srAnalysis.nearestResistance.distancePercent,
      };
      
      if (signalType === 'sell' || signalType === 'strong_sell' || signalType === null) {
        confidence += 15;
        signalType = signalType || 'entry_opportunity';
        reasons.push(`Near resistance at $${nearLevel.price.toFixed(2)}`);
        reasonsAr.push(`قريب من المقاومة عند $${nearLevel.price.toFixed(2)}`);
      }
    }
  }
  
  // 4. تحليل Order Blocks
  if (smcAnalysis?.orderBlocks && smcAnalysis.orderBlocks.length > 0) {
    const nearestOB = smcAnalysis.orderBlocks.find(ob => {
      const distance = Math.abs(currentPrice - ob.midPrice) / currentPrice * 100;
      return distance < LEVEL_PROXIMITY_PERCENT;
    });
    
    if (nearestOB) {
      sources.levels = true;
      if (!nearLevel) {
        nearLevel = {
          type: 'order_block',
          price: nearestOB.midPrice,
          distance: Math.abs(currentPrice - nearestOB.midPrice) / currentPrice * 100,
        };
      }
      confidence += 10;
      reasons.push(`At ${nearestOB.type} Order Block`);
      reasonsAr.push(`عند Order Block ${nearestOB.type === 'bullish' ? 'صاعد' : 'هابط'}`);
    }
  }
  
  // 5. تحليل فيبوناتشي
  if (fibAnalysis?.primarySetup?.priceInGoldenZone) {
    sources.levels = true;
    confidence += 15;
    reasons.push('In Fibonacci Golden Zone');
    reasonsAr.push('في منطقة فيبوناتشي الذهبية');
  }
  
  // التحقق من الحد الأدنى للثقة
  if (!signalType || confidence < MIN_CONFIDENCE) {
    return null;
  }
  
  // حساب أسعار الصفقة
  const isBuy = signalType === 'buy' || signalType === 'strong_buy' || 
                (signalType === 'entry_opportunity' && nearLevel?.type === 'support');
  
  let entryPrice = currentPrice;
  let stopLoss: number;
  let takeProfit: number;
  
  if (isBuy) {
    // صفقة شراء
    if (nearLevel?.type === 'support') {
      stopLoss = nearLevel.price * 0.99; // 1% تحت الدعم
    } else {
      stopLoss = currentPrice * 0.985; // 1.5% تحت السعر
    }
    
    if (srAnalysis?.nearestResistance) {
      takeProfit = srAnalysis.nearestResistance.zone.priceLevel;
    } else {
      takeProfit = currentPrice * 1.025; // 2.5% فوق السعر
    }
  } else {
    // صفقة بيع
    if (nearLevel?.type === 'resistance') {
      stopLoss = nearLevel.price * 1.01; // 1% فوق المقاومة
    } else {
      stopLoss = currentPrice * 1.015; // 1.5% فوق السعر
    }
    
    if (srAnalysis?.nearestSupport) {
      takeProfit = srAnalysis.nearestSupport.zone.priceLevel;
    } else {
      takeProfit = currentPrice * 0.975; // 2.5% تحت السعر
    }
  }
  
  const risk = Math.abs(entryPrice - stopLoss);
  const reward = Math.abs(takeProfit - entryPrice);
  const riskRewardRatio = risk > 0 ? reward / risk : 1;
  
  return {
    id: `signal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: signalType,
    confidence: Math.min(100, Math.round(confidence)),
    currentPrice,
    entryPrice,
    stopLoss,
    takeProfit,
    riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
    sources,
    technicalSignals: signalType.includes('buy') ? buySignals : sellSignals,
    predictionDirection: prediction?.overallDirection,
    predictionConfidence: prediction?.overallConfidence,
    nearLevel,
    reasons,
    reasonsAr,
    timestamp: new Date(),
  };
}

/**
 * تحويل إشارة التداول إلى إشعار
 */
export function tradingSignalToAlert(signal: TradingSignal): SmartAlert {
  const isBuy = signal.type === 'buy' || signal.type === 'strong_buy' || 
                (signal.type === 'entry_opportunity' && signal.nearLevel?.type === 'support');
  
  const isStrong = signal.type === 'strong_buy' || signal.type === 'strong_sell';
  
  // تحديد العنوان
  let title: string;
  let titleAr: string;
  let icon: string;
  let color: string;
  
  switch (signal.type) {
    case 'strong_buy':
      title = 'Strong Buy Signal';
      titleAr = 'إشارة شراء قوية';
      icon = '🚀';
      color = '#00E676';
      break;
    case 'buy':
      title = 'Buy Signal';
      titleAr = 'إشارة شراء';
      icon = '📈';
      color = '#00E676';
      break;
    case 'strong_sell':
      title = 'Strong Sell Signal';
      titleAr = 'إشارة بيع قوية';
      icon = '💥';
      color = '#FF1744';
      break;
    case 'sell':
      title = 'Sell Signal';
      titleAr = 'إشارة بيع';
      icon = '📉';
      color = '#FF1744';
      break;
    case 'entry_opportunity':
      title = 'Entry Opportunity';
      titleAr = 'فرصة دخول';
      icon = '🎯';
      color = '#F5C518';
      break;
    case 'exit_warning':
      title = 'Exit Warning';
      titleAr = 'تحذير خروج';
      icon = '⚠️';
      color = '#FF9100';
      break;
  }
  
  // تحديد المصادر
  const sourcesList: string[] = [];
  if (signal.sources.technical) sourcesList.push('التحليل الفني');
  if (signal.sources.prediction) sourcesList.push('التنبؤ');
  if (signal.sources.levels) sourcesList.push('المستويات');
  
  const message = `Confidence: ${signal.confidence}% | Sources: ${sourcesList.join(', ')}`;
  const messageAr = `الثقة: ${signal.confidence}% | المصدر: ${sourcesList.join(' + ')}`;
  
  // الشرح المبسط
  const simpleExplanation = `${isStrong ? 'Strong ' : ''}${isBuy ? 'Buy' : 'Sell'} signal with ${signal.confidence}% confidence`;
  const simpleExplanationAr = `${isStrong ? 'قوية - ' : ''}${isBuy ? 'شراء' : 'بيع'} | R:R ${signal.riskRewardRatio}:1`;
  
  // اقتراحات الإجراء
  const actionSuggestions: ActionSuggestion = {
    action: isBuy ? 'buy' : 'sell',
    entryPrice: signal.entryPrice,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
    reasoning: signal.reasons.join('. '),
    reasoningAr: signal.reasonsAr.join('\n'),
    riskLevel: signal.riskRewardRatio >= 2.5 ? 'low' : signal.riskRewardRatio >= 1.5 ? 'medium' : 'high',
    riskRewardRatio: signal.riskRewardRatio,
  };
  
  return createAlert(
    'entry_signal',
    title,
    titleAr,
    message,
    messageAr,
    {
      priority: isStrong ? 'critical' : 'high',
      priceLevel: signal.currentPrice,
      currentPrice: signal.currentPrice,
      simpleExplanation,
      simpleExplanationAr,
      actionSuggestions,
    }
  );
}

/**
 * فحص وإرسال إشعارات التداول
 */
export function checkAndTriggerTradingAlerts(input: TradingAlertsInput): TradingSignal | null {
  const signal = checkTradingSignals(input);
  
  if (signal) {
    const alert = tradingSignalToAlert(signal);
    getAlertManager().trigger(alert);
  }
  
  return signal;
}

// ============================================================================
// Throttling للإشعارات
// ============================================================================

const lastSignalRef: Record<string, number> = {};
const THROTTLE_MS = 300000; // 5 دقائق

/**
 * فحص وإرسال إشعارات التداول مع throttling
 */
export function checkAndTriggerTradingAlertsThrottled(input: TradingAlertsInput): TradingSignal | null {
  const signal = checkTradingSignals(input);
  
  if (signal) {
    const now = Date.now();
    const key = `${signal.type}-${signal.nearLevel?.type || 'none'}`;
    
    if (!lastSignalRef[key] || now - lastSignalRef[key] > THROTTLE_MS) {
      lastSignalRef[key] = now;
      const alert = tradingSignalToAlert(signal);
      getAlertManager().trigger(alert);
      return signal;
    }
  }
  
  return null;
}







