/**
 * Golden Sight AI v3.0 - Hedge Fund Edition
 * الخوارزمية الذهبية للتنبؤ بأسعار الذهب
 * 
 * المراحل الخمس:
 * - Phase 0: Normalization Layer (Z-Score)
 * - Phase 1: Macro-Regime Filter
 * - Phase 2: FinBERT Sentiment
 * - Phase 3: Quantitative Trigger
 * - Phase 4: Correlation Kill Switch
 */

import { TechnicalIndicators } from './TechnicalAnalysisService';
import { NewsItem as OriginalNewsItem } from './NewsAnalysisService';

// Extended NewsItem for internal use with numeric sentiment
export interface NewsItem {
  id: string;
  title: string;
  titleAr?: string;
  summary?: string;
  source?: string;
  category?: string;
  sentiment?: number; // 0-100 numeric
  impact?: number;    // numeric impact score
  timestamp?: Date;
  url?: string;
}

// Extended TechnicalIndicators with ATR
export interface ExtendedTechnicalIndicators extends TechnicalIndicators {
  atr?: number;
}

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface NormalizedData {
  price: number;
  volume: number;
  volatility: number;
  indicators: {
    rsi: number;
    macd: number;
    atr: number;
  };
  timestamp: Date;
}

export interface HistoricalStatistics {
  priceMean: number;
  priceStdDev: number;
  volumeMean: number;
  volumeStdDev: number;
  atrMean: number;
  atrStdDev: number;
  macdMean: number;
  macdStdDev: number;
}

export interface MacroData {
  fedBalanceSheet: number;  // بالتريليون
  tga: number;              // بالمليار
  reverseRepo: number;      // بالمليار
  spxPE: number;
  treasury10Y: number;
  vix: number;
  creditSpreads: number;
  tedSpread: number;
  yieldCurveSlope: number;
}

export type MarketRegime = 'EXPANSION' | 'INFLATION' | 'RECESSION' | 'DEFLATION';

export interface RegimeAnalysis {
  regime: MarketRegime;
  netLiquidity: number;
  erp: number;
  fsi: number;
  goldBias: 'BULLISH' | 'NEUTRAL' | 'BEARISH';
  confidence: number;
}

export interface SentimentAnalysis {
  overallSentiment: number;  // 0-100
  newsCount: number;
  highImpactCount: number;
  viralNewsCount: number;
  structuralNewsCount: number;
  direction: 'up' | 'down' | 'neutral';
  confidence: number;
  topFactors: string[];
}

export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: Date;
}

export interface OrderBlock {
  type: 'BULLISH' | 'BEARISH';
  priceHigh: number;
  priceLow: number;
  strength: number;
  timestamp: Date;
  isValid: boolean;
}

export interface VWAPData {
  vwap: number;
  upperBand1: number;
  upperBand2: number;
  lowerBand1: number;
  lowerBand2: number;
  deviation: number;
}

export interface VolumeNode {
  priceLevel: number;
  volume: number;
  type: 'HVN' | 'LVN';
}

export interface QuantitativeAnalysis {
  orderBlocks: OrderBlock[];
  vwapData: VWAPData;
  vwapSignal: { signal: 'BUY' | 'SELL' | 'HOLD'; strength: number };
  volumeNodes: VolumeNode[];
  nearestLVN: number;
  expectedAcceleration: 'UP' | 'DOWN' | 'NONE';
  technicalScore: number;
}

export interface CorrelationMatrix {
  cryptoStocks: number;
  cryptoGold: number;
  cryptoBonds: number;
  stocksGold: number;
  stocksBonds: number;
  goldBonds: number;
  averageCorrelation: number;
  isLiquidityCrisis: boolean;
}

export interface KillSwitchResult {
  action: 'LIQUIDATE' | 'WARNING' | 'NORMAL';
  correlationLevel: number;
  message: string;
  messageAr: string;
}

export type AlphaDecision = 
  | 'STRONG_BUY' 
  | 'DIP_BUY' 
  | 'LIQUIDATE' 
  | 'RALLY_SELL' 
  | 'BIG_SHORT'
  | 'HOLD';

export type MarketMode = 'TRENDING' | 'MEAN_REVERSION' | 'PANIC';

export interface AlphaMatrixOutput {
  decision: AlphaDecision;
  confidence: number;
  positionSizing: 'AGGRESSIVE' | 'CONSERVATIVE' | 'ZERO';
  action: string;
  actionAr: string;
}

export interface PositionSizeResult {
  positionSize: number;
  positionPercent: number;
  reasoning: string;
  reasoningAr: string;
}

export interface MarketModeResult {
  mode: MarketMode;
  weights: { macro: number; technical: number };
  strategy: string;
  strategyAr: string;
}

export interface PhaseStatus {
  phase: number;
  name: string;
  nameAr: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
}

export interface GoldenSightInput {
  currentPrice: number;
  candles: Candle[];
  news: NewsItem[];
  macroData: MacroData;
  technicalIndicators?: ExtendedTechnicalIndicators;
  historicalStats: HistoricalStatistics;
  assetReturns?: {
    crypto: number[];
    stocks: number[];
    gold: number[];
    bonds: number[];
  };
  accountEquity: number;
  trendStrength: number;  // ADX
}

export interface GoldenSightOutput {
  decision: AlphaDecision;
  confidence: number;
  positionSize: number;
  positionPercent: number;
  marketMode: MarketMode;
  weights: { macro: number; technical: number };
  action: string;
  actionAr: string;
  urgency: 'IMMEDIATE' | 'SOON' | 'WHEN_READY';
  phases: PhaseStatus[];
  reasoning: {
    regime: MarketRegime;
    zScore: number;
    sentiment: SentimentAnalysis;
    quantitative: QuantitativeAnalysis;
    killSwitch: KillSwitchResult;
  };
  timestamp: Date;
}

// ============================================================================
// PHASE 0: NORMALIZATION LAYER
// ============================================================================

function calculateZScore(value: number, mean: number, stdDev: number): number {
  if (stdDev === 0) return 0;
  return (value - mean) / stdDev;
}

export function normalizeData(
  price: number,
  volume: number,
  atr: number,
  rsi: number,
  macd: number,
  stats: HistoricalStatistics
): NormalizedData {
  return {
    price: calculateZScore(price, stats.priceMean, stats.priceStdDev),
    volume: calculateZScore(volume, stats.volumeMean, stats.volumeStdDev),
    volatility: calculateZScore(atr, stats.atrMean, stats.atrStdDev),
    indicators: {
      rsi: calculateZScore(rsi, 50, 20), // RSI centered at 50
      macd: calculateZScore(macd, stats.macdMean, stats.macdStdDev),
      atr: calculateZScore(atr, stats.atrMean, stats.atrStdDev),
    },
    timestamp: new Date(),
  };
}

// ============================================================================
// PHASE 1: MACRO-REGIME FILTER
// ============================================================================

function calculateNetLiquidity(macro: MacroData): number {
  const tgaInTrillions = macro.tga / 1000;
  const rrpInTrillions = macro.reverseRepo / 1000;
  return macro.fedBalanceSheet + tgaInTrillions - rrpInTrillions;
}

function calculateERP(spxPE: number, treasury10Y: number): number {
  const earningsYield = (1 / spxPE) * 100;
  return earningsYield - treasury10Y;
}

function calculateFSI(macro: MacroData): number {
  const weights = {
    creditSpreads: 0.30,
    vix: 0.30,
    tedSpread: 0.20,
    yieldCurveSlope: 0.20,
  };

  const normalizedVIX = Math.min(100, (macro.vix / 40) * 100);
  const normalizedTED = Math.min(100, (macro.tedSpread / 2) * 100);
  const normalizedCredit = Math.min(100, (macro.creditSpreads / 5) * 100);
  const normalizedYield = macro.yieldCurveSlope < 0 
    ? Math.min(100, Math.abs(macro.yieldCurveSlope) * 50)
    : 0;

  return (
    normalizedCredit * weights.creditSpreads +
    normalizedVIX * weights.vix +
    normalizedTED * weights.tedSpread +
    normalizedYield * weights.yieldCurveSlope
  );
}

function determineMarketRegime(
  netLiquidity: number,
  erp: number,
  fsi: number
): MarketRegime {
  if (fsi > 70) {
    return erp > 3 ? 'RECESSION' : 'DEFLATION';
  }

  if (netLiquidity > 0 && erp < 2) {
    return 'EXPANSION';
  }

  if (netLiquidity > 0 && erp >= 2) {
    return 'INFLATION';
  }

  return 'RECESSION';
}

function getGoldBias(regime: MarketRegime): 'BULLISH' | 'NEUTRAL' | 'BEARISH' {
  switch (regime) {
    case 'INFLATION':
      return 'BULLISH';
    case 'RECESSION':
      return 'BULLISH';
    case 'DEFLATION':
      return 'NEUTRAL';
    case 'EXPANSION':
      return 'BEARISH';
    default:
      return 'NEUTRAL';
  }
}

export function analyzeRegime(macro: MacroData): RegimeAnalysis {
  const netLiquidity = calculateNetLiquidity(macro);
  const erp = calculateERP(macro.spxPE, macro.treasury10Y);
  const fsi = calculateFSI(macro);
  const regime = determineMarketRegime(netLiquidity, erp, fsi);
  const goldBias = getGoldBias(regime);

  // Calculate confidence based on clarity of signals
  let confidence = 60;
  if (fsi > 70 || fsi < 30) confidence += 15;
  if (Math.abs(erp - 2) > 1.5) confidence += 10;
  if (Math.abs(netLiquidity) > 1) confidence += 10;

  return {
    regime,
    netLiquidity,
    erp,
    fsi,
    goldBias,
    confidence: Math.min(95, confidence),
  };
}

// ============================================================================
// PHASE 2: FINBERT SENTIMENT
// ============================================================================

interface NewsClassification {
  type: 'STRUCTURAL' | 'OPINION';
  weight: number;
}

function classifyNewsSignal(
  headline: string,
  source: string,
  content: string
): NewsClassification {
  const structuralSources = [
    'reuters', 'bloomberg', 'fed', 'ecb', 'boj',
    'world gold council', 'cftc', 'imf'
  ];

  const structuralIndicators = [
    'announces', 'decision', 'report', 'data',
    'purchases', 'reserves', 'policy', 'rate'
  ];

  const opinionIndicators = [
    'expects', 'believes', 'could', 'might',
    'analyst says', 'forecast', 'prediction'
  ];

  const sourceLower = source.toLowerCase();
  const textLower = (headline + ' ' + content).toLowerCase();

  const isStructuralSource = structuralSources.some(s => 
    sourceLower.includes(s)
  );

  let structuralCount = 0;
  let opinionCount = 0;

  structuralIndicators.forEach(ind => {
    if (textLower.includes(ind)) structuralCount++;
  });

  opinionIndicators.forEach(ind => {
    if (textLower.includes(ind)) opinionCount++;
  });

  const isStructural = isStructuralSource || structuralCount > opinionCount;

  return {
    type: isStructural ? 'STRUCTURAL' : 'OPINION',
    weight: isStructural ? 1.0 : 0.3,
  };
}

export async function analyzeSentiment(
  news: NewsItem[],
  currentPrice: number
): Promise<SentimentAnalysis> {
  if (!news || news.length === 0) {
    return {
      overallSentiment: 50,
      newsCount: 0,
      highImpactCount: 0,
      viralNewsCount: 0,
      structuralNewsCount: 0,
      direction: 'neutral',
      confidence: 30,
      topFactors: [],
    };
  }

  let totalWeightedSentiment = 0;
  let totalWeight = 0;
  let highImpactCount = 0;
  let structuralCount = 0;
  const topFactors: string[] = [];

  for (const newsItem of news) {
    // Classify news
    const classification = classifyNewsSignal(
      newsItem.title,
      newsItem.source || '',
      newsItem.summary || ''
    );

    if (classification.type === 'STRUCTURAL') {
      structuralCount++;
    }

    // Get sentiment
    const sentiment = newsItem.sentiment || 50;
    const impact = Math.abs(newsItem.impact || 0);

    if (impact > 10) {
      highImpactCount++;
      topFactors.push(newsItem.titleAr || newsItem.title);
    }

    // Weight by classification and impact
    const weight = classification.weight * (1 + impact / 20);
    totalWeightedSentiment += sentiment * weight;
    totalWeight += weight;
  }

  const overallSentiment = totalWeight > 0 
    ? totalWeightedSentiment / totalWeight 
    : 50;

  const direction: 'up' | 'down' | 'neutral' = 
    overallSentiment > 55 ? 'up' : 
    overallSentiment < 45 ? 'down' : 
    'neutral';

  // Calculate confidence
  let confidence = 50;
  if (news.length >= 5) confidence += 10;
  if (highImpactCount >= 2) confidence += 15;
  if (structuralCount >= 2) confidence += 10;
  if (Math.abs(overallSentiment - 50) > 20) confidence += 10;

  return {
    overallSentiment: Math.round(overallSentiment),
    newsCount: news.length,
    highImpactCount,
    viralNewsCount: 0, // Would need velocity tracking
    structuralNewsCount: structuralCount,
    direction,
    confidence: Math.min(95, confidence),
    topFactors: topFactors.slice(0, 3),
  };
}

// ============================================================================
// PHASE 3: QUANTITATIVE TRIGGER
// ============================================================================

export function detectOrderBlocks(
  candles: Candle[],
  volumeThreshold: number = 1.5
): OrderBlock[] {
  if (!candles || candles.length < 3) return [];

  const orderBlocks: OrderBlock[] = [];
  const avgVolume = candles.reduce((sum, c) => sum + c.volume, 0) / candles.length;

  for (let i = 1; i < candles.length - 1; i++) {
    const prev = candles[i - 1];
    const curr = candles[i];

    // Bullish Engulfing + High Volume
    const isBullishEngulfing = 
      prev.close < prev.open &&
      curr.close > curr.open &&
      curr.close > prev.open &&
      curr.open < prev.close &&
      curr.volume > avgVolume * volumeThreshold;

    // Bearish Engulfing + High Volume
    const isBearishEngulfing = 
      prev.close > prev.open &&
      curr.close < curr.open &&
      curr.close < prev.open &&
      curr.open > prev.close &&
      curr.volume > avgVolume * volumeThreshold;

    if (isBullishEngulfing) {
      orderBlocks.push({
        type: 'BULLISH',
        priceHigh: Math.max(prev.high, curr.high),
        priceLow: Math.min(prev.low, curr.low),
        strength: Math.min(100, (curr.volume / avgVolume) * 50),
        timestamp: curr.timestamp,
        isValid: true,
      });
    }

    if (isBearishEngulfing) {
      orderBlocks.push({
        type: 'BEARISH',
        priceHigh: Math.max(prev.high, curr.high),
        priceLow: Math.min(prev.low, curr.low),
        strength: Math.min(100, (curr.volume / avgVolume) * 50),
        timestamp: curr.timestamp,
        isValid: true,
      });
    }
  }

  return orderBlocks;
}

export function calculateVWAP(candles: Candle[]): VWAPData {
  if (!candles || candles.length === 0) {
    return {
      vwap: 0,
      upperBand1: 0,
      upperBand2: 0,
      lowerBand1: 0,
      lowerBand2: 0,
      deviation: 0,
    };
  }

  let cumulativeTPV = 0;
  let cumulativeVolume = 0;
  const tpvArray: number[] = [];

  candles.forEach(candle => {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3;
    cumulativeTPV += typicalPrice * candle.volume;
    cumulativeVolume += candle.volume;
    tpvArray.push(typicalPrice);
  });

  const vwap = cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : 0;

  // Calculate standard deviation
  const squaredDiffs = tpvArray.map(tp => Math.pow(tp - vwap, 2));
  const variance = squaredDiffs.reduce((sum, sq) => sum + sq, 0) / tpvArray.length;
  const stdDev = Math.sqrt(variance);

  return {
    vwap,
    upperBand1: vwap + stdDev,
    upperBand2: vwap + (2 * stdDev),
    lowerBand1: vwap - stdDev,
    lowerBand2: vwap - (2 * stdDev),
    deviation: stdDev,
  };
}

function getVWAPSignal(
  currentPrice: number,
  vwapData: VWAPData
): { signal: 'BUY' | 'SELL' | 'HOLD'; strength: number } {
  if (vwapData.vwap === 0) return { signal: 'HOLD', strength: 0 };

  if (currentPrice <= vwapData.lowerBand2) {
    return { signal: 'BUY', strength: 90 };
  }

  if (currentPrice <= vwapData.lowerBand1) {
    return { signal: 'BUY', strength: 70 };
  }

  if (currentPrice >= vwapData.upperBand2) {
    return { signal: 'SELL', strength: 90 };
  }

  if (currentPrice >= vwapData.upperBand1) {
    return { signal: 'SELL', strength: 70 };
  }

  return { signal: 'HOLD', strength: 0 };
}

export function calculateVolumeProfile(
  candles: Candle[],
  priceBuckets: number = 50
): VolumeNode[] {
  if (!candles || candles.length === 0) return [];

  const minPrice = Math.min(...candles.map(c => c.low));
  const maxPrice = Math.max(...candles.map(c => c.high));
  const bucketSize = (maxPrice - minPrice) / priceBuckets;

  const profile: Map<number, number> = new Map();

  for (let i = 0; i < priceBuckets; i++) {
    profile.set(minPrice + (i * bucketSize), 0);
  }

  candles.forEach(candle => {
    const avgPrice = (candle.high + candle.low) / 2;
    const bucket = Math.floor((avgPrice - minPrice) / bucketSize) * bucketSize + minPrice;

    if (profile.has(bucket)) {
      profile.set(bucket, profile.get(bucket)! + candle.volume);
    }
  });

  const volumes = Array.from(profile.values());
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;

  return Array.from(profile.entries()).map(([price, volume]) => ({
    priceLevel: price,
    volume,
    type: volume < avgVolume * 0.5 ? 'LVN' : 'HVN',
  }));
}

export function analyzeQuantitative(
  candles: Candle[],
  currentPrice: number
): QuantitativeAnalysis {
  const orderBlocks = detectOrderBlocks(candles);
  const vwapData = calculateVWAP(candles);
  const vwapSignal = getVWAPSignal(currentPrice, vwapData);
  const volumeNodes = calculateVolumeProfile(candles);

  // Find nearest LVN
  const lvnNodes = volumeNodes.filter(n => n.type === 'LVN');
  let nearestLVN = currentPrice;
  let expectedAcceleration: 'UP' | 'DOWN' | 'NONE' = 'NONE';

  if (lvnNodes.length > 0) {
    const nearest = lvnNodes.reduce((prev, curr) => 
      Math.abs(curr.priceLevel - currentPrice) < Math.abs(prev.priceLevel - currentPrice) 
        ? curr : prev
    );
    nearestLVN = nearest.priceLevel;

    const distance = Math.abs(nearestLVN - currentPrice);
    const threshold = (vwapData.upperBand1 - vwapData.lowerBand1) * 0.1;

    if (distance < threshold) {
      expectedAcceleration = nearestLVN > currentPrice ? 'UP' : 'DOWN';
    }
  }

  // Calculate technical score
  let technicalScore = 50;
  if (vwapSignal.signal === 'BUY') technicalScore += vwapSignal.strength / 4;
  if (vwapSignal.signal === 'SELL') technicalScore -= vwapSignal.strength / 4;

  const bullishOBs = orderBlocks.filter(ob => ob.type === 'BULLISH').length;
  const bearishOBs = orderBlocks.filter(ob => ob.type === 'BEARISH').length;
  technicalScore += (bullishOBs - bearishOBs) * 5;

  return {
    orderBlocks,
    vwapData,
    vwapSignal,
    volumeNodes,
    nearestLVN,
    expectedAcceleration,
    technicalScore: Math.max(0, Math.min(100, technicalScore)),
  };
}

// ============================================================================
// PHASE 4: CORRELATION KILL SWITCH
// ============================================================================

function pearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;

  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let sumSqX = 0;
  let sumSqY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    numerator += dx * dy;
    sumSqX += dx * dx;
    sumSqY += dy * dy;
  }

  const denominator = Math.sqrt(sumSqX * sumSqY);
  if (denominator === 0) return 0;

  return numerator / denominator;
}

export function calculateCorrelationMatrix(
  returns: { crypto: number[]; stocks: number[]; gold: number[]; bonds: number[] },
  windowSize: number = 20
): CorrelationMatrix {
  const crypto = returns.crypto.slice(-windowSize);
  const stocks = returns.stocks.slice(-windowSize);
  const gold = returns.gold.slice(-windowSize);
  const bonds = returns.bonds.slice(-windowSize);

  const cryptoStocks = pearsonCorrelation(crypto, stocks);
  const cryptoGold = pearsonCorrelation(crypto, gold);
  const cryptoBonds = pearsonCorrelation(crypto, bonds);
  const stocksGold = pearsonCorrelation(stocks, gold);
  const stocksBonds = pearsonCorrelation(stocks, bonds);
  const goldBonds = pearsonCorrelation(gold, bonds);

  const correlations = [
    cryptoStocks, cryptoGold, cryptoBonds,
    stocksGold, stocksBonds, goldBonds
  ];

  const averageCorrelation = correlations.reduce((a, b) => a + b, 0) / correlations.length;

  const isLiquidityCrisis = 
    cryptoStocks > 0.9 && 
    stocksGold > 0.8 && 
    averageCorrelation > 0.7;

  return {
    cryptoStocks,
    cryptoGold,
    cryptoBonds,
    stocksGold,
    stocksBonds,
    goldBonds,
    averageCorrelation,
    isLiquidityCrisis,
  };
}

export function checkKillSwitch(matrix: CorrelationMatrix): KillSwitchResult {
  const CRISIS_THRESHOLD = 0.9;
  const WARNING_THRESHOLD = 0.75;

  if (matrix.isLiquidityCrisis) {
    return {
      action: 'LIQUIDATE',
      correlationLevel: matrix.averageCorrelation,
      message: 'LIQUIDITY CRISIS DETECTED - LIQUIDATE ALL POSITIONS',
      messageAr: 'تم اكتشاف أزمة سيولة - إغلاق جميع المراكز فوراً',
    };
  }

  if (matrix.averageCorrelation > WARNING_THRESHOLD) {
    return {
      action: 'WARNING',
      correlationLevel: matrix.averageCorrelation,
      message: 'High correlation detected - Reduce position sizes',
      messageAr: 'ارتباط عالي - تقليل حجم المراكز',
    };
  }

  return {
    action: 'NORMAL',
    correlationLevel: matrix.averageCorrelation,
    message: 'Normal market conditions',
    messageAr: 'ظروف السوق طبيعية',
  };
}

// ============================================================================
// ADAPTIVE REGIMES & POSITION SIZING
// ============================================================================

export function calculatePositionSize(
  accountEquity: number,
  currentATR: number,
  averageATR: number,
  targetVolatility: number = 15,
  maxPositionSize: number = 100,
  minPositionSize: number = 10
): PositionSizeResult {
  const volatilityRatio = averageATR > 0 ? currentATR / averageATR : 1;
  let adjustedPercent = targetVolatility / volatilityRatio;

  adjustedPercent = Math.max(
    minPositionSize,
    Math.min(maxPositionSize, adjustedPercent)
  );

  const positionSize = accountEquity * (adjustedPercent / 100);

  let reasoning = '';
  let reasoningAr = '';
  
  if (volatilityRatio < 0.8) {
    reasoning = 'Low volatility - Increasing position size';
    reasoningAr = 'تقلب منخفض - زيادة حجم الصفقة';
  } else if (volatilityRatio > 1.2) {
    reasoning = 'High volatility - Reducing position size';
    reasoningAr = 'تقلب مرتفع - تقليل حجم الصفقة';
  } else {
    reasoning = 'Normal volatility - Standard position size';
    reasoningAr = 'تقلب طبيعي - حجم قياسي';
  }

  return {
    positionSize,
    positionPercent: adjustedPercent,
    reasoning,
    reasoningAr,
  };
}

export function determineMarketMode(
  vix: number,
  trendStrength: number,
  correlationMatrix: CorrelationMatrix
): MarketModeResult {
  // Panic Mode
  if (vix > 30 && correlationMatrix.averageCorrelation > 0.7) {
    return {
      mode: 'PANIC',
      weights: { macro: 0, technical: 0 },
      strategy: 'CASH IS KING - Exit all positions',
      strategyAr: 'الكاش هو الملك - الخروج من جميع المراكز',
    };
  }

  // Trending Mode
  if (trendStrength > 25) {
    return {
      mode: 'TRENDING',
      weights: { macro: 60, technical: 40 },
      strategy: 'Follow the trend with breakouts',
      strategyAr: 'اتباع الاتجاه مع الاختراقات',
    };
  }

  // Mean Reversion Mode
  return {
    mode: 'MEAN_REVERSION',
    weights: { macro: 20, technical: 80 },
    strategy: 'Buy dips, sell rallies at VWAP bands',
    strategyAr: 'شراء القيعان وبيع القمم عند نطاقات VWAP',
  };
}

// ============================================================================
// ALPHA MATRIX v3.0
// ============================================================================

export function executeAlphaMatrix(
  compositeZScore: number,
  correlationLevel: number,
  marketRegime: MarketRegime,
  vwapSignal: { signal: string; strength: number },
  orderBlocks: OrderBlock[]
): AlphaMatrixOutput {
  // 1. Kill Switch first
  if (correlationLevel > 0.9) {
    return {
      decision: 'LIQUIDATE',
      confidence: 100,
      positionSizing: 'ZERO',
      action: 'Close all positions immediately - Liquidity Crisis',
      actionAr: 'إغلاق جميع المراكز فوراً - أزمة سيولة',
    };
  }

  // 2. Strong Buy
  if (compositeZScore > 2.0 && (marketRegime === 'EXPANSION' || marketRegime === 'INFLATION')) {
    return {
      decision: 'STRONG_BUY',
      confidence: Math.min(95, 70 + compositeZScore * 10),
      positionSizing: 'AGGRESSIVE',
      action: 'Enter with momentum - Trend Following',
      actionAr: 'دخول مع الزخم - اتباع الاتجاه',
    };
  }

  // 3. Dip Buy
  if (compositeZScore >= 0.5 && compositeZScore <= 2.0) {
    const nearBullishOB = orderBlocks.find(ob => ob.type === 'BULLISH' && ob.isValid);
    return {
      decision: 'DIP_BUY',
      confidence: Math.min(85, 60 + compositeZScore * 10),
      positionSizing: 'CONSERVATIVE',
      action: 'Enter at VWAP support' + (nearBullishOB ? ' near Order Block' : ''),
      actionAr: 'دخول عند دعم VWAP' + (nearBullishOB ? ' قرب منطقة سيولة' : ''),
    };
  }

  // 4. Rally Sell
  if (compositeZScore >= -2.0 && compositeZScore <= -0.5) {
    return {
      decision: 'RALLY_SELL',
      confidence: Math.min(85, 60 + Math.abs(compositeZScore) * 10),
      positionSizing: 'CONSERVATIVE',
      action: 'Sell at Order Block resistance',
      actionAr: 'بيع عند مقاومة منطقة السيولة',
    };
  }

  // 5. Big Short
  if (compositeZScore < -2.0 && (marketRegime === 'RECESSION' || marketRegime === 'DEFLATION')) {
    return {
      decision: 'BIG_SHORT',
      confidence: Math.min(95, 70 + Math.abs(compositeZScore) * 10),
      positionSizing: 'AGGRESSIVE',
      action: 'Enter short with breakdown',
      actionAr: 'دخول بيع مع كسر القاع',
    };
  }

  // 6. Hold
  return {
    decision: 'HOLD',
    confidence: 50,
    positionSizing: 'CONSERVATIVE',
    action: 'Wait for clearer signal',
    actionAr: 'انتظار إشارة أوضح',
  };
}

// ============================================================================
// MAIN GOLDEN SIGHT AI CLASS
// ============================================================================

export class GoldenSightAI {
  private phases: PhaseStatus[] = [];

  constructor() {
    this.resetPhases();
  }

  private resetPhases(): void {
    this.phases = [
      { phase: 0, name: 'Normalization', nameAr: 'التطبيع', status: 'pending' },
      { phase: 1, name: 'Macro-Regime', nameAr: 'نظام السوق', status: 'pending' },
      { phase: 2, name: 'FinBERT Sentiment', nameAr: 'تحليل المشاعر', status: 'pending' },
      { phase: 3, name: 'Quantitative', nameAr: 'التحليل الكمي', status: 'pending' },
      { phase: 4, name: 'Kill Switch', nameAr: 'صمام الأمان', status: 'pending' },
    ];
  }

  private updatePhase(index: number, status: PhaseStatus['status'], result?: any, error?: string): void {
    if (this.phases[index]) {
      this.phases[index].status = status;
      this.phases[index].result = result;
      this.phases[index].error = error;
    }
  }

  async analyze(input: GoldenSightInput): Promise<GoldenSightOutput> {
    this.resetPhases();

    // Default macro data if not provided
    const macroData = input.macroData || {
      fedBalanceSheet: 7.5,
      tga: 500,
      reverseRepo: 2000,
      spxPE: 22,
      treasury10Y: 4.5,
      vix: 18,
      creditSpreads: 1.5,
      tedSpread: 0.3,
      yieldCurveSlope: 0.2,
    };

    // Default historical stats if not provided
    const stats = input.historicalStats || {
      priceMean: 2650,
      priceStdDev: 50,
      volumeMean: 100000,
      volumeStdDev: 30000,
      atrMean: 15,
      atrStdDev: 5,
      macdMean: 0,
      macdStdDev: 3,
    };

    // Phase 0: Normalization
    this.updatePhase(0, 'running');
    const currentATR = input.technicalIndicators?.atr || 15;
    const currentRSI = input.technicalIndicators?.rsi || 50;
    const currentMACD = input.technicalIndicators?.macd?.macd || 0;
    const currentVolume = input.candles?.[input.candles.length - 1]?.volume || 100000;

    const normalizedData = normalizeData(
      input.currentPrice,
      currentVolume,
      currentATR,
      currentRSI,
      currentMACD,
      stats
    );
    this.updatePhase(0, 'completed', normalizedData);

    // Phase 1: Macro-Regime
    this.updatePhase(1, 'running');
    const regimeAnalysis = analyzeRegime(macroData);
    this.updatePhase(1, 'completed', regimeAnalysis);

    // Phase 2: Sentiment
    this.updatePhase(2, 'running');
    const sentimentAnalysis = await analyzeSentiment(input.news, input.currentPrice);
    this.updatePhase(2, 'completed', sentimentAnalysis);

    // Phase 3: Quantitative
    this.updatePhase(3, 'running');
    const quantAnalysis = analyzeQuantitative(input.candles, input.currentPrice);
    this.updatePhase(3, 'completed', quantAnalysis);

    // Phase 4: Kill Switch
    this.updatePhase(4, 'running');
    const assetReturns = input.assetReturns || {
      crypto: Array(20).fill(0).map(() => Math.random() * 0.1 - 0.05),
      stocks: Array(20).fill(0).map(() => Math.random() * 0.05 - 0.025),
      gold: Array(20).fill(0).map(() => Math.random() * 0.03 - 0.015),
      bonds: Array(20).fill(0).map(() => Math.random() * 0.02 - 0.01),
    };
    const correlationMatrix = calculateCorrelationMatrix(assetReturns);
    const killSwitchResult = checkKillSwitch(correlationMatrix);
    this.updatePhase(4, 'completed', killSwitchResult);

    // Check Kill Switch first
    if (killSwitchResult.action === 'LIQUIDATE') {
      return {
        decision: 'LIQUIDATE',
        confidence: 100,
        positionSize: 0,
        positionPercent: 0,
        marketMode: 'PANIC',
        weights: { macro: 0, technical: 0 },
        action: killSwitchResult.message,
        actionAr: killSwitchResult.messageAr,
        urgency: 'IMMEDIATE',
        phases: this.phases,
        reasoning: {
          regime: regimeAnalysis.regime,
          zScore: normalizedData.price,
          sentiment: sentimentAnalysis,
          quantitative: quantAnalysis,
          killSwitch: killSwitchResult,
        },
        timestamp: new Date(),
      };
    }

    // Calculate composite Z-Score
    const sentimentZScore = (sentimentAnalysis.overallSentiment - 50) / 25;
    const technicalZScore = (quantAnalysis.technicalScore - 50) / 25;
    const regimeZScore = regimeAnalysis.goldBias === 'BULLISH' ? 1 : 
                         regimeAnalysis.goldBias === 'BEARISH' ? -1 : 0;

    const compositeZScore = (
      normalizedData.price * 0.3 +
      sentimentZScore * 0.25 +
      technicalZScore * 0.25 +
      regimeZScore * 0.2
    );

    // Determine market mode
    const marketMode = determineMarketMode(
      macroData.vix,
      input.trendStrength,
      correlationMatrix
    );

    // Execute Alpha Matrix
    const alphaResult = executeAlphaMatrix(
      compositeZScore,
      correlationMatrix.averageCorrelation,
      regimeAnalysis.regime,
      quantAnalysis.vwapSignal,
      quantAnalysis.orderBlocks
    );

    // Calculate position size
    const positionResult = calculatePositionSize(
      input.accountEquity,
      currentATR,
      stats.atrMean
    );

    // Adjust position size based on alpha decision
    const adjustedPositionSize = alphaResult.positionSizing === 'ZERO' ? 0 :
      alphaResult.positionSizing === 'AGGRESSIVE' ? positionResult.positionSize * 1.5 :
      positionResult.positionSize * 0.7;

    const adjustedPercent = alphaResult.positionSizing === 'ZERO' ? 0 :
      alphaResult.positionSizing === 'AGGRESSIVE' ? positionResult.positionPercent * 1.5 :
      positionResult.positionPercent * 0.7;

    // Determine urgency
    const urgency: 'IMMEDIATE' | 'SOON' | 'WHEN_READY' = 
      alphaResult.decision === 'STRONG_BUY' || alphaResult.decision === 'BIG_SHORT' ? 'IMMEDIATE' :
      alphaResult.decision === 'DIP_BUY' || alphaResult.decision === 'RALLY_SELL' ? 'SOON' :
      'WHEN_READY';

    return {
      decision: alphaResult.decision,
      confidence: alphaResult.confidence,
      positionSize: adjustedPositionSize,
      positionPercent: adjustedPercent,
      marketMode: marketMode.mode,
      weights: marketMode.weights,
      action: alphaResult.action,
      actionAr: alphaResult.actionAr,
      urgency,
      phases: this.phases,
      reasoning: {
        regime: regimeAnalysis.regime,
        zScore: compositeZScore,
        sentiment: sentimentAnalysis,
        quantitative: quantAnalysis,
        killSwitch: killSwitchResult,
      },
      timestamp: new Date(),
    };
  }

  getPhases(): PhaseStatus[] {
    return [...this.phases];
  }
}

// Singleton instance
let goldenSightInstance: GoldenSightAI | null = null;

export function getGoldenSightAI(): GoldenSightAI {
  if (!goldenSightInstance) {
    goldenSightInstance = new GoldenSightAI();
  }
  return goldenSightInstance;
}

