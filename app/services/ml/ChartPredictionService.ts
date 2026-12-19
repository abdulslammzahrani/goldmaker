/**
 * Chart Prediction Service
 * خدمة التنبؤ المحسنة للعرض على التشارت
 * 
 * - توليد نقاط التنبؤ للعرض على التشارت
 * - حساب نطاق الثقة (Confidence Band) أعلى وأسفل خط التنبؤ
 * - توليد سيناريوهات متعددة (Bullish/Bearish/Base Case)
 * - ربط التنبؤ مع مستويات S/R وFibonacci
 */

import { SRZone, SRAnalysisResult } from './SmartSRService';
import { FibonacciLevel, FibonacciSetup } from './FibonacciService';
import { SMCAnalysisResult } from './SmartMoneyService';

// ============================================================================
// Types
// ============================================================================

export interface PredictionPoint {
  time: number; // timestamp
  timeLabel: string; // e.g., "15m", "1h", "4h"
  price: number;
  priceHigh: number; // Upper confidence band
  priceLow: number; // Lower confidence band
  confidence: number; // 0-100
  direction: 'up' | 'down' | 'neutral';
}

export interface PredictionScenario {
  id: string;
  name: string;
  nameAr: string;
  type: 'bullish' | 'bearish' | 'base';
  probability: number; // 0-100
  targetPrice: number;
  stopLoss: number;
  points: PredictionPoint[];
  color: string;
  triggers: string[];
  triggersAr: string[];
}

export interface PredictionTarget {
  id: string;
  price: number;
  label: string;
  labelAr: string;
  type: 'tp1' | 'tp2' | 'tp3' | 'sl' | 'pivot';
  probability: number;
  timeframe: string;
  color: string;
  isHit: boolean;
}

export interface ChartPredictionResult {
  currentPrice: number;
  timestamp: Date;
  
  // Main prediction line
  mainPrediction: PredictionPoint[];
  
  // Confidence band (area)
  confidenceBand: {
    upper: number[];
    lower: number[];
    times: number[];
  };
  
  // Multiple scenarios
  scenarios: PredictionScenario[];
  activeScenario: PredictionScenario;
  
  // Targets
  targets: PredictionTarget[];
  
  // Key levels intersection
  keyIntersections: {
    price: number;
    time: number;
    type: 'support' | 'resistance' | 'fibonacci' | 'order_block';
    label: string;
  }[];
  
  // Summary
  overallDirection: 'up' | 'down' | 'neutral';
  overallConfidence: number;
  primaryReason: string;
  primaryReasonAr: string;
  reasons: string[];
  reasonsAr: string[];
}

export interface ChartPredictionInput {
  currentPrice: number;
  historicalPrices?: number[];
  srAnalysis?: SRAnalysisResult;
  fibSetup?: FibonacciSetup;
  smcAnalysis?: SMCAnalysisResult;
  newsAnalysis?: {
    averageSentiment: number;
    totalImpact: number;
  };
  technicalIndicators?: {
    trend: 'bullish' | 'bearish' | 'neutral';
    rsi?: number;
    macd?: { value: number; signal: number; histogram: number };
  };
  timeframes?: number[]; // in minutes
}

// ============================================================================
// Configuration
// ============================================================================

const CONFIG = {
  defaultTimeframes: [15, 60, 240, 1440], // 15m, 1h, 4h, 1d
  baseVolatility: 0.003, // 0.3% base volatility
  confidenceDecayRate: 0.15, // 15% decay per timeframe step
  maxPredictionChange: 0.05, // 5% max price change
  scenarioWeights: {
    bullish: 0.33,
    bearish: 0.33,
    base: 0.34,
  },
};

// ============================================================================
// Core Functions
// ============================================================================

/**
 * Generate prediction points for chart visualization
 */
export function generateChartPrediction(input: ChartPredictionInput): ChartPredictionResult {
  const {
    currentPrice,
    historicalPrices = [],
    srAnalysis,
    fibSetup,
    smcAnalysis,
    newsAnalysis,
    technicalIndicators,
    timeframes = CONFIG.defaultTimeframes,
  } = input;

  const now = Date.now();
  
  // Calculate base direction and confidence
  const { direction, confidence, reasons, reasonsAr } = calculateBaseDirection(
    currentPrice,
    newsAnalysis,
    technicalIndicators,
    smcAnalysis
  );
  
  // Generate main prediction line
  const mainPrediction = generatePredictionLine(
    currentPrice,
    direction,
    confidence,
    timeframes,
    now
  );
  
  // Generate confidence band
  const confidenceBand = generateConfidenceBand(
    mainPrediction,
    currentPrice,
    confidence
  );
  
  // Generate scenarios
  const scenarios = generateScenarios(
    currentPrice,
    direction,
    confidence,
    timeframes,
    now,
    srAnalysis,
    fibSetup
  );
  
  // Determine active scenario
  const activeScenario = scenarios.find(s => s.type === 
    (direction === 'up' ? 'bullish' : direction === 'down' ? 'bearish' : 'base')
  ) || scenarios[0];
  
  // Generate targets
  const targets = generateTargets(
    currentPrice,
    direction,
    srAnalysis,
    fibSetup
  );
  
  // Find key level intersections
  const keyIntersections = findKeyIntersections(
    mainPrediction,
    srAnalysis,
    fibSetup
  );
  
  // Determine primary reason
  const primaryReason = reasons[0] || 'Technical analysis';
  const primaryReasonAr = reasonsAr[0] || 'التحليل الفني';
  
  return {
    currentPrice,
    timestamp: new Date(),
    mainPrediction,
    confidenceBand,
    scenarios,
    activeScenario,
    targets,
    keyIntersections,
    overallDirection: direction,
    overallConfidence: confidence,
    primaryReason,
    primaryReasonAr,
    reasons,
    reasonsAr,
  };
}

/**
 * Calculate base direction and confidence from inputs
 */
function calculateBaseDirection(
  currentPrice: number,
  newsAnalysis?: { averageSentiment: number; totalImpact: number },
  technicalIndicators?: { trend: 'bullish' | 'bearish' | 'neutral'; rsi?: number },
  smcAnalysis?: SMCAnalysisResult
): {
  direction: 'up' | 'down' | 'neutral';
  confidence: number;
  reasons: string[];
  reasonsAr: string[];
} {
  let bullishScore = 0;
  let bearishScore = 0;
  let confidence = 50;
  const reasons: string[] = [];
  const reasonsAr: string[] = [];
  
  // News sentiment impact (35% weight)
  if (newsAnalysis) {
    if (newsAnalysis.averageSentiment > 60) {
      bullishScore += 35;
      confidence += 10;
      reasons.push(`Bullish news sentiment (${newsAnalysis.averageSentiment}%)`);
      reasonsAr.push(`أخبار صعودية (${newsAnalysis.averageSentiment}%)`);
    } else if (newsAnalysis.averageSentiment < 40) {
      bearishScore += 35;
      confidence += 10;
      reasons.push(`Bearish news sentiment (${newsAnalysis.averageSentiment}%)`);
      reasonsAr.push(`أخبار هبوطية (${newsAnalysis.averageSentiment}%)`);
    }
    
    if (Math.abs(newsAnalysis.totalImpact) > 10) {
      confidence += 8;
    }
  }
  
  // Technical indicators (25% weight)
  if (technicalIndicators) {
    if (technicalIndicators.trend === 'bullish') {
      bullishScore += 25;
      confidence += 8;
      reasons.push('Bullish technical trend');
      reasonsAr.push('اتجاه فني صعودي');
    } else if (technicalIndicators.trend === 'bearish') {
      bearishScore += 25;
      confidence += 8;
      reasons.push('Bearish technical trend');
      reasonsAr.push('اتجاه فني هبوطي');
    }
    
    // RSI
    if (technicalIndicators.rsi !== undefined) {
      if (technicalIndicators.rsi < 30) {
        bullishScore += 10;
        reasons.push('RSI oversold - bounce expected');
        reasonsAr.push('RSI مفرط البيع - ارتداد متوقع');
      } else if (technicalIndicators.rsi > 70) {
        bearishScore += 10;
        reasons.push('RSI overbought - correction expected');
        reasonsAr.push('RSI مفرط الشراء - تصحيح متوقع');
      }
    }
  }
  
  // SMC analysis (25% weight)
  if (smcAnalysis) {
    if (smcAnalysis.currentTrend === 'bullish') {
      bullishScore += 25;
      confidence += 10;
      reasons.push('Smart Money bullish structure');
      reasonsAr.push('هيكل الأموال الذكية صعودي');
    } else if (smcAnalysis.currentTrend === 'bearish') {
      bearishScore += 25;
      confidence += 10;
      reasons.push('Smart Money bearish structure');
      reasonsAr.push('هيكل الأموال الذكية هبوطي');
    }
    
    // Active order blocks
    if (smcAnalysis.activeOrderBlocks.length > 0) {
      const nearestOB = smcAnalysis.activeOrderBlocks[0];
      if (nearestOB.type === 'bullish' && currentPrice <= nearestOB.high * 1.005) {
        bullishScore += 15;
        reasons.push('Near bullish Order Block');
        reasonsAr.push('بالقرب من Order Block صاعد');
      } else if (nearestOB.type === 'bearish' && currentPrice >= nearestOB.low * 0.995) {
        bearishScore += 15;
        reasons.push('Near bearish Order Block');
        reasonsAr.push('بالقرب من Order Block هابط');
      }
    }
  }
  
  // Determine direction
  let direction: 'up' | 'down' | 'neutral' = 'neutral';
  if (bullishScore > bearishScore + 15) {
    direction = 'up';
  } else if (bearishScore > bullishScore + 15) {
    direction = 'down';
  }
  
  // Cap confidence
  confidence = Math.min(95, Math.max(30, confidence));
  
  // Add default reason if none
  if (reasons.length === 0) {
    reasons.push('Neutral market conditions');
    reasonsAr.push('ظروف السوق محايدة');
  }
  
  return { direction, confidence, reasons, reasonsAr };
}

/**
 * Generate main prediction line
 */
function generatePredictionLine(
  currentPrice: number,
  direction: 'up' | 'down' | 'neutral',
  confidence: number,
  timeframes: number[],
  startTime: number
): PredictionPoint[] {
  const points: PredictionPoint[] = [];
  const directionMultiplier = direction === 'up' ? 1 : direction === 'down' ? -1 : 0;
  
  // Add current point
  points.push({
    time: startTime,
    timeLabel: 'الآن',
    price: currentPrice,
    priceHigh: currentPrice,
    priceLow: currentPrice,
    confidence: confidence,
    direction: direction,
  });
  
  // Generate prediction for each timeframe
  for (let i = 0; i < timeframes.length; i++) {
    const tf = timeframes[i];
    const progress = (i + 1) / timeframes.length;
    
    // Calculate price change with diminishing effect over time
    const maxChange = CONFIG.maxPredictionChange * (1 - progress * 0.5);
    const baseChange = maxChange * (confidence / 100) * directionMultiplier;
    
    // Add some wave motion for realism
    const waveAmplitude = CONFIG.baseVolatility * currentPrice;
    const wave = Math.sin(progress * Math.PI * 2) * waveAmplitude * 0.5;
    
    const predictedPrice = currentPrice * (1 + baseChange) + wave;
    
    // Confidence decreases over time
    const timeDecay = 1 - (progress * CONFIG.confidenceDecayRate);
    const adjustedConfidence = Math.max(30, confidence * timeDecay);
    
    // Calculate confidence band width
    const bandWidth = currentPrice * CONFIG.baseVolatility * (1 + progress * 2);
    
    points.push({
      time: startTime + tf * 60 * 1000,
      timeLabel: formatTimeframe(tf),
      price: Math.round(predictedPrice * 100) / 100,
      priceHigh: Math.round((predictedPrice + bandWidth) * 100) / 100,
      priceLow: Math.round((predictedPrice - bandWidth) * 100) / 100,
      confidence: Math.round(adjustedConfidence),
      direction: predictedPrice > currentPrice ? 'up' : predictedPrice < currentPrice ? 'down' : 'neutral',
    });
  }
  
  return points;
}

/**
 * Generate confidence band for area chart
 */
function generateConfidenceBand(
  predictionLine: PredictionPoint[],
  currentPrice: number,
  baseConfidence: number
): {
  upper: number[];
  lower: number[];
  times: number[];
} {
  const upper: number[] = [];
  const lower: number[] = [];
  const times: number[] = [];
  
  // Interpolate between prediction points for smooth band
  for (let i = 0; i < predictionLine.length - 1; i++) {
    const start = predictionLine[i];
    const end = predictionLine[i + 1];
    const steps = 5; // Interpolation steps between points
    
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const time = start.time + (end.time - start.time) * t;
      const price = start.price + (end.price - start.price) * t;
      const high = start.priceHigh + (end.priceHigh - start.priceHigh) * t;
      const low = start.priceLow + (end.priceLow - start.priceLow) * t;
      
      times.push(time);
      upper.push(high);
      lower.push(low);
    }
  }
  
  return { upper, lower, times };
}

/**
 * Generate multiple scenarios (bullish, bearish, base)
 */
function generateScenarios(
  currentPrice: number,
  primaryDirection: 'up' | 'down' | 'neutral',
  confidence: number,
  timeframes: number[],
  startTime: number,
  srAnalysis?: SRAnalysisResult,
  fibSetup?: FibonacciSetup
): PredictionScenario[] {
  const scenarios: PredictionScenario[] = [];
  
  // Calculate probabilities based on primary direction
  let bullishProb = 33;
  let bearishProb = 33;
  let baseProb = 34;
  
  if (primaryDirection === 'up') {
    bullishProb = Math.min(70, 40 + confidence * 0.3);
    bearishProb = Math.max(10, 30 - confidence * 0.2);
    baseProb = 100 - bullishProb - bearishProb;
  } else if (primaryDirection === 'down') {
    bearishProb = Math.min(70, 40 + confidence * 0.3);
    bullishProb = Math.max(10, 30 - confidence * 0.2);
    baseProb = 100 - bullishProb - bearishProb;
  }
  
  // Bullish scenario
  const bullishTarget = srAnalysis?.nearestResistance?.zone.priceLevel 
    || fibSetup?.levels.find(l => l.type === 'extension' && l.ratio === 1.618)?.price
    || currentPrice * 1.02;
  
  scenarios.push({
    id: 'scenario-bullish',
    name: 'Bullish',
    nameAr: 'صعودي',
    type: 'bullish',
    probability: Math.round(bullishProb),
    targetPrice: Math.round(bullishTarget * 100) / 100,
    stopLoss: Math.round(currentPrice * 0.99 * 100) / 100,
    points: generatePredictionLine(currentPrice, 'up', confidence + 15, timeframes, startTime),
    color: '#00E676',
    triggers: ['Break above resistance', 'Bullish volume spike', 'News catalyst'],
    triggersAr: ['اختراق المقاومة', 'ارتفاع حجم صعودي', 'محفز إخباري'],
  });
  
  // Bearish scenario
  const bearishTarget = srAnalysis?.nearestSupport?.zone.priceLevel 
    || fibSetup?.levels.find(l => l.type === 'retracement' && l.ratio === 0.618)?.price
    || currentPrice * 0.98;
  
  scenarios.push({
    id: 'scenario-bearish',
    name: 'Bearish',
    nameAr: 'هبوطي',
    type: 'bearish',
    probability: Math.round(bearishProb),
    targetPrice: Math.round(bearishTarget * 100) / 100,
    stopLoss: Math.round(currentPrice * 1.01 * 100) / 100,
    points: generatePredictionLine(currentPrice, 'down', confidence + 15, timeframes, startTime),
    color: '#FF1744',
    triggers: ['Break below support', 'Bearish divergence', 'Risk-off sentiment'],
    triggersAr: ['كسر الدعم', 'انحراف هبوطي', 'نفور من المخاطرة'],
  });
  
  // Base case (consolidation)
  scenarios.push({
    id: 'scenario-base',
    name: 'Consolidation',
    nameAr: 'تداول عرضي',
    type: 'base',
    probability: Math.round(baseProb),
    targetPrice: currentPrice,
    stopLoss: currentPrice,
    points: generatePredictionLine(currentPrice, 'neutral', confidence, timeframes, startTime),
    color: '#FFC107',
    triggers: ['No clear catalyst', 'Low volume', 'Waiting for news'],
    triggersAr: ['لا يوجد محفز واضح', 'حجم منخفض', 'انتظار الأخبار'],
  });
  
  return scenarios;
}

/**
 * Generate price targets
 */
function generateTargets(
  currentPrice: number,
  direction: 'up' | 'down' | 'neutral',
  srAnalysis?: SRAnalysisResult,
  fibSetup?: FibonacciSetup
): PredictionTarget[] {
  const targets: PredictionTarget[] = [];
  
  if (direction === 'up' || direction === 'neutral') {
    // Bullish targets
    const tp1 = srAnalysis?.nearestResistance?.zone.priceLevel 
      || currentPrice * 1.005;
    const tp2 = fibSetup?.levels.find(l => l.ratio === 1.272)?.price 
      || currentPrice * 1.01;
    const tp3 = fibSetup?.levels.find(l => l.ratio === 1.618)?.price 
      || currentPrice * 1.015;
    const sl = srAnalysis?.nearestSupport?.zone.priceLevel 
      || currentPrice * 0.99;
    
    targets.push({
      id: 'tp1',
      price: Math.round(tp1 * 100) / 100,
      label: 'TP1',
      labelAr: 'الهدف 1',
      type: 'tp1',
      probability: 65,
      timeframe: '1-4h',
      color: '#00E676',
      isHit: false,
    });
    
    targets.push({
      id: 'tp2',
      price: Math.round(tp2 * 100) / 100,
      label: 'TP2',
      labelAr: 'الهدف 2',
      type: 'tp2',
      probability: 45,
      timeframe: '4-24h',
      color: '#00BCD4',
      isHit: false,
    });
    
    targets.push({
      id: 'tp3',
      price: Math.round(tp3 * 100) / 100,
      label: 'TP3',
      labelAr: 'الهدف 3',
      type: 'tp3',
      probability: 30,
      timeframe: '1-3d',
      color: '#7C4DFF',
      isHit: false,
    });
    
    targets.push({
      id: 'sl',
      price: Math.round(sl * 100) / 100,
      label: 'SL',
      labelAr: 'وقف الخسارة',
      type: 'sl',
      probability: 0,
      timeframe: '-',
      color: '#FF1744',
      isHit: false,
    });
  }
  
  if (direction === 'down') {
    // Bearish targets (inverted)
    const tp1 = srAnalysis?.nearestSupport?.zone.priceLevel 
      || currentPrice * 0.995;
    const tp2 = currentPrice * 0.99;
    const tp3 = currentPrice * 0.985;
    const sl = srAnalysis?.nearestResistance?.zone.priceLevel 
      || currentPrice * 1.01;
    
    targets.push({
      id: 'tp1',
      price: Math.round(tp1 * 100) / 100,
      label: 'TP1',
      labelAr: 'الهدف 1',
      type: 'tp1',
      probability: 65,
      timeframe: '1-4h',
      color: '#FF1744',
      isHit: false,
    });
    
    targets.push({
      id: 'tp2',
      price: Math.round(tp2 * 100) / 100,
      label: 'TP2',
      labelAr: 'الهدف 2',
      type: 'tp2',
      probability: 45,
      timeframe: '4-24h',
      color: '#FF9800',
      isHit: false,
    });
    
    targets.push({
      id: 'tp3',
      price: Math.round(tp3 * 100) / 100,
      label: 'TP3',
      labelAr: 'الهدف 3',
      type: 'tp3',
      probability: 30,
      timeframe: '1-3d',
      color: '#9C27B0',
      isHit: false,
    });
    
    targets.push({
      id: 'sl',
      price: Math.round(sl * 100) / 100,
      label: 'SL',
      labelAr: 'وقف الخسارة',
      type: 'sl',
      probability: 0,
      timeframe: '-',
      color: '#00E676',
      isHit: false,
    });
  }
  
  return targets;
}

/**
 * Find intersections with key levels
 */
function findKeyIntersections(
  predictionLine: PredictionPoint[],
  srAnalysis?: SRAnalysisResult,
  fibSetup?: FibonacciSetup
): ChartPredictionResult['keyIntersections'] {
  const intersections: ChartPredictionResult['keyIntersections'] = [];
  
  if (!srAnalysis && !fibSetup) return intersections;
  
  // Check S/R intersections
  if (srAnalysis) {
    for (const zone of srAnalysis.zones.slice(0, 3)) {
      for (let i = 1; i < predictionLine.length; i++) {
        const prev = predictionLine[i - 1];
        const curr = predictionLine[i];
        
        // Check if line crosses zone
        if ((prev.price < zone.priceLevel && curr.price >= zone.priceLevel) ||
            (prev.price > zone.priceLevel && curr.price <= zone.priceLevel)) {
          intersections.push({
            price: zone.priceLevel,
            time: curr.time,
            type: zone.type,
            label: `${zone.type === 'support' ? 'S' : 'R'} $${zone.priceLevel.toFixed(0)}`,
          });
          break;
        }
      }
    }
  }
  
  // Check Fibonacci intersections
  if (fibSetup) {
    const keyFibLevels = fibSetup.levels.filter(l => l.isKey);
    
    for (const level of keyFibLevels) {
      for (let i = 1; i < predictionLine.length; i++) {
        const prev = predictionLine[i - 1];
        const curr = predictionLine[i];
        
        if ((prev.price < level.price && curr.price >= level.price) ||
            (prev.price > level.price && curr.price <= level.price)) {
          intersections.push({
            price: level.price,
            time: curr.time,
            type: 'fibonacci',
            label: `Fib ${level.label}`,
          });
          break;
        }
      }
    }
  }
  
  return intersections;
}

/**
 * Format timeframe for display
 */
function formatTimeframe(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}د`;
  } else if (minutes < 1440) {
    return `${minutes / 60}س`;
  } else if (minutes < 10080) {
    return `${minutes / 1440}ي`;
  } else {
    return `${minutes / 10080}أ`;
  }
}

/**
 * Get prediction color based on direction and confidence
 */
export function getPredictionColor(direction: 'up' | 'down' | 'neutral', confidence: number): string {
  if (direction === 'up') {
    return confidence >= 70 ? '#00E676' : '#69F0AE';
  } else if (direction === 'down') {
    return confidence >= 70 ? '#FF1744' : '#FF5252';
  }
  return '#FFC107';
}

/**
 * Get gradient colors for prediction area
 */
export function getPredictionGradient(direction: 'up' | 'down' | 'neutral'): {
  start: string;
  end: string;
} {
  if (direction === 'up') {
    return { start: 'rgba(0, 230, 118, 0.4)', end: 'rgba(0, 230, 118, 0)' };
  } else if (direction === 'down') {
    return { start: 'rgba(255, 23, 68, 0.4)', end: 'rgba(255, 23, 68, 0)' };
  }
  return { start: 'rgba(255, 193, 7, 0.4)', end: 'rgba(255, 193, 7, 0)' };
}







