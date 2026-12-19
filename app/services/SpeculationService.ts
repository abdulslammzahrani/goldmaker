/**
 * Speculation Service
 * خدمة المضاربة الذكية للتداول السريع
 */

import { TechnicalIndicators, TechnicalSignal, calculateAllIndicators, generateTechnicalSignals } from './TechnicalAnalysisService';
import { AdvancedRecommendation, generateRecommendation } from './RecommendationEngine';
import { GoldPriceData, HistoricalPriceData } from './DataIntegrationService';

// ============================================================================
// Types & Interfaces
// ============================================================================

export type TrendDirection = 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
export type MarketSpeed = 'slow' | 'moderate' | 'fast' | 'volatile';
export type SignalType = 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';

export interface LivePriceInfo {
  currentPrice: number;
  previousPrice: number;
  change24h: number;
  changePercent24h: number;
  dayHigh: number;
  dayLow: number;
  lastUpdate: Date;
  source: string;
}

export interface TrendInfo {
  direction: TrendDirection;
  strength: number; // 0-100
  description: string;
  descriptionAr: string;
}

export interface MarketSpeedInfo {
  speed: MarketSpeed;
  volatilityPercent: number;
  priceChangesPerMinute: number;
  description: string;
  descriptionAr: string;
}

export interface ActiveSignal {
  id: string;
  type: SignalType;
  strength: number; // 0-100
  validUntil: Date;
  expectedProfit: number; // percentage
  targetPrice: number;
  stopLoss: number;
  recommendation: string;
  recommendationAr: string;
  reasons: string[];
  reasonsAr: string[];
  issuedAt: Date;
}

export interface EntryExitPoints {
  idealEntry: number;
  currentPrice: number;
  entryDeviation: number; // percentage from ideal
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  stopLoss: number;
  dynamicStopLoss: number;
  riskRewardRatio: number;
  suggestedPositionSize: number; // percentage of capital
  trailingStopPercent: number;
}

export interface ScalpingMetrics {
  shortTermMomentum: number; // -100 to 100
  rsiShortTerm: number;
  priceVelocity: number; // price change per second
  spreadEstimate: number;
  liquidityScore: number; // 0-100
  optimalScalpWindow: number; // minutes
}

export interface SpeculationSnapshot {
  livePrice: LivePriceInfo;
  trend: TrendInfo;
  marketSpeed: MarketSpeedInfo;
  activeSignal: ActiveSignal | null;
  entryExit: EntryExitPoints;
  scalping: ScalpingMetrics;
  technicalIndicators: TechnicalIndicators | null;
  technicalSignals: TechnicalSignal[];
  timestamp: Date;
}

// ============================================================================
// Price History Tracking (for volatility calculation)
// ============================================================================

const priceHistory: { price: number; timestamp: Date }[] = [];
const MAX_PRICE_HISTORY = 100;

/**
 * Add price to history for volatility tracking
 */
export function addPriceToHistory(price: number): void {
  priceHistory.push({ price, timestamp: new Date() });
  if (priceHistory.length > MAX_PRICE_HISTORY) {
    priceHistory.shift();
  }
}

/**
 * Get price history
 */
export function getPriceHistory(): { price: number; timestamp: Date }[] {
  return [...priceHistory];
}

// ============================================================================
// Trend Analysis
// ============================================================================

/**
 * Calculate trend direction and strength
 */
export function calculateTrend(
  currentPrice: number,
  historicalData: HistoricalPriceData[],
  indicators?: TechnicalIndicators
): TrendInfo {
  if (historicalData.length < 5) {
    return {
      direction: 'neutral',
      strength: 50,
      description: 'Insufficient data for trend analysis',
      descriptionAr: 'بيانات غير كافية لتحليل الاتجاه',
    };
  }

  // Calculate short-term trend (last 10 candles)
  const recentData = historicalData.slice(-10);
  const startPrice = recentData[0].close;
  const priceChange = ((currentPrice - startPrice) / startPrice) * 100;

  // Calculate trend using multiple factors
  let trendScore = 0;

  // Factor 1: Price momentum (weight: 40%)
  trendScore += priceChange * 4;

  // Factor 2: SMA alignment (weight: 30%)
  if (indicators) {
    if (indicators.sma.sma20 > indicators.sma.sma50) {
      trendScore += 15;
    } else {
      trendScore -= 15;
    }
    if (indicators.sma.sma50 > indicators.sma.sma200) {
      trendScore += 15;
    } else {
      trendScore -= 15;
    }
  }

  // Factor 3: RSI direction (weight: 15%)
  if (indicators) {
    if (indicators.rsi > 50) {
      trendScore += (indicators.rsi - 50) * 0.3;
    } else {
      trendScore -= (50 - indicators.rsi) * 0.3;
    }
  }

  // Factor 4: MACD (weight: 15%)
  if (indicators && indicators.macd.histogram > 0) {
    trendScore += 7.5;
  } else if (indicators && indicators.macd.histogram < 0) {
    trendScore -= 7.5;
  }

  // Normalize score to -100 to 100
  trendScore = Math.max(-100, Math.min(100, trendScore));

  // Determine direction
  let direction: TrendDirection;
  let description: string;
  let descriptionAr: string;

  if (trendScore >= 60) {
    direction = 'strong_bullish';
    description = 'Gold is in a strong uptrend';
    descriptionAr = 'الذهب في اتجاه صاعد قوي حالياً';
  } else if (trendScore >= 20) {
    direction = 'bullish';
    description = 'Gold is in a moderate uptrend';
    descriptionAr = 'الذهب في اتجاه صاعد معتدل';
  } else if (trendScore <= -60) {
    direction = 'strong_bearish';
    description = 'Gold is in a strong downtrend';
    descriptionAr = 'الذهب في اتجاه هابط قوي حالياً';
  } else if (trendScore <= -20) {
    direction = 'bearish';
    description = 'Gold is in a moderate downtrend';
    descriptionAr = 'الذهب في اتجاه هابط معتدل';
  } else {
    direction = 'neutral';
    description = 'Gold is moving sideways';
    descriptionAr = 'الذهب يتحرك في نطاق عرضي';
  }

  // Convert score to strength (0-100)
  const strength = Math.round(Math.abs(trendScore));

  return {
    direction,
    strength,
    description,
    descriptionAr,
  };
}

// ============================================================================
// Market Speed Analysis
// ============================================================================

/**
 * Calculate market speed/volatility
 */
export function calculateMarketSpeed(
  historicalData: HistoricalPriceData[]
): MarketSpeedInfo {
  if (historicalData.length < 5) {
    return {
      speed: 'moderate',
      volatilityPercent: 0.5,
      priceChangesPerMinute: 0,
      description: 'Market is moving at normal pace',
      descriptionAr: 'السوق يتحرك بوتيرة طبيعية',
    };
  }

  // Calculate recent volatility
  const recentData = historicalData.slice(-20);
  const priceChanges: number[] = [];

  for (let i = 1; i < recentData.length; i++) {
    const change = Math.abs(
      ((recentData[i].close - recentData[i - 1].close) / recentData[i - 1].close) * 100
    );
    priceChanges.push(change);
  }

  const avgVolatility = priceChanges.reduce((a, b) => a + b, 0) / priceChanges.length;
  const maxChange = Math.max(...priceChanges);

  // Calculate price changes per minute (using price history if available)
  let changesPerMinute = 0;
  if (priceHistory.length >= 2) {
    const recentPrices = priceHistory.slice(-10);
    const timeSpanMs = recentPrices[recentPrices.length - 1].timestamp.getTime() - recentPrices[0].timestamp.getTime();
    const timeSpanMinutes = timeSpanMs / 60000;
    if (timeSpanMinutes > 0) {
      let changes = 0;
      for (let i = 1; i < recentPrices.length; i++) {
        if (recentPrices[i].price !== recentPrices[i - 1].price) {
          changes++;
        }
      }
      changesPerMinute = changes / timeSpanMinutes;
    }
  }

  // Determine speed category
  let speed: MarketSpeed;
  let description: string;
  let descriptionAr: string;

  if (avgVolatility >= 1.0 || maxChange >= 2.0) {
    speed = 'volatile';
    description = 'Market is extremely volatile - high risk';
    descriptionAr = 'السوق متقلب جداً - مخاطر عالية';
  } else if (avgVolatility >= 0.5) {
    speed = 'fast';
    description = 'Market is moving fast - stay alert';
    descriptionAr = 'السوق يتحرك بسرعة - كن متيقظاً';
  } else if (avgVolatility >= 0.2) {
    speed = 'moderate';
    description = 'Market is moving at normal pace';
    descriptionAr = 'السوق يتحرك بوتيرة متوسطة';
  } else {
    speed = 'slow';
    description = 'Market is quiet - low volatility';
    descriptionAr = 'السوق هادئ - تقلبات منخفضة';
  }

  return {
    speed,
    volatilityPercent: Math.round(avgVolatility * 100) / 100,
    priceChangesPerMinute: Math.round(changesPerMinute * 10) / 10,
    description,
    descriptionAr,
  };
}

// ============================================================================
// Signal Generation
// ============================================================================

/**
 * Generate active trading signal
 */
export function generateActiveSignal(
  currentPrice: number,
  recommendation: AdvancedRecommendation | null,
  technicalSignals: TechnicalSignal[]
): ActiveSignal | null {
  if (!recommendation) {
    // Generate basic signal from technical signals only
    if (technicalSignals.length === 0) {
      return null;
    }

    const buySignals = technicalSignals.filter(s => s.type === 'buy');
    const sellSignals = technicalSignals.filter(s => s.type === 'sell');
    const strongSignals = technicalSignals.filter(s => s.strength === 'strong' || s.strength === 'very_strong');

    let signalType: SignalType = 'hold';
    let strength = 50;

    if (buySignals.length > sellSignals.length && strongSignals.length > 0) {
      signalType = buySignals.length >= 3 ? 'strong_buy' : 'buy';
      strength = 60 + buySignals.length * 5;
    } else if (sellSignals.length > buySignals.length && strongSignals.length > 0) {
      signalType = sellSignals.length >= 3 ? 'strong_sell' : 'sell';
      strength = 60 + sellSignals.length * 5;
    }

    if (signalType === 'hold') {
      return null;
    }

    const isBuy = signalType === 'buy' || signalType === 'strong_buy';
    const targetMultiplier = signalType.includes('strong') ? 0.02 : 0.015;
    const stopMultiplier = 0.01;

    return {
      id: `sig-${Date.now()}`,
      type: signalType,
      strength: Math.min(95, strength),
      validUntil: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      expectedProfit: targetMultiplier * 100,
      targetPrice: isBuy 
        ? Math.round(currentPrice * (1 + targetMultiplier) * 100) / 100
        : Math.round(currentPrice * (1 - targetMultiplier) * 100) / 100,
      stopLoss: isBuy
        ? Math.round(currentPrice * (1 - stopMultiplier) * 100) / 100
        : Math.round(currentPrice * (1 + stopMultiplier) * 100) / 100,
      recommendation: isBuy ? 'Buy Now' : 'Sell Now',
      recommendationAr: isBuy ? 'اشترِ الآن' : 'بِع الآن',
      reasons: technicalSignals.map(s => s.description),
      reasonsAr: technicalSignals.map(s => s.descriptionAr),
      issuedAt: new Date(),
    };
  }

  // Use recommendation
  let signalType: SignalType;
  switch (recommendation.action) {
    case 'STRONG_BUY':
      signalType = 'strong_buy';
      break;
    case 'BUY':
      signalType = 'buy';
      break;
    case 'STRONG_SELL':
      signalType = 'strong_sell';
      break;
    case 'SELL':
      signalType = 'sell';
      break;
    default:
      signalType = 'hold';
  }

  if (signalType === 'hold') {
    return null;
  }

  const isBuy = signalType === 'buy' || signalType === 'strong_buy';

  return {
    id: recommendation.id,
    type: signalType,
    strength: recommendation.confidence,
    validUntil: recommendation.validUntil,
    expectedProfit: Math.round(
      Math.abs(((recommendation.targetPrice - recommendation.entryPrice) / recommendation.entryPrice) * 100) * 10
    ) / 10,
    targetPrice: recommendation.targetPrice,
    stopLoss: recommendation.stopLoss,
    recommendation: isBuy ? 'Buy Now' : 'Sell Now',
    recommendationAr: isBuy ? 'اشترِ الآن' : 'بِع الآن',
    reasons: recommendation.reasons,
    reasonsAr: recommendation.reasonsAr,
    issuedAt: recommendation.issuedAt,
  };
}

// ============================================================================
// Entry/Exit Points Calculation
// ============================================================================

/**
 * Calculate optimal entry and exit points
 */
export function calculateEntryExitPoints(
  currentPrice: number,
  indicators: TechnicalIndicators | null,
  activeSignal: ActiveSignal | null
): EntryExitPoints {
  // Base calculations
  let idealEntry = currentPrice;
  let stopLoss = currentPrice * 0.99;
  let takeProfit1 = currentPrice * 1.01;
  let takeProfit2 = currentPrice * 1.015;
  let takeProfit3 = currentPrice * 1.02;

  // Use support/resistance if available
  if (indicators?.supportResistance) {
    const { support, resistance } = indicators.supportResistance;

    if (support.length > 0) {
      // Ideal entry near support
      idealEntry = support[0] * 1.002; // Slightly above support
      stopLoss = support[0] * 0.995; // Below support
    }

    if (resistance.length > 0) {
      takeProfit1 = resistance[0] * 0.998; // Slightly below first resistance
      if (resistance.length > 1) {
        takeProfit2 = resistance[1] * 0.998;
      }
      if (resistance.length > 2) {
        takeProfit3 = resistance[2] * 0.998;
      }
    }
  }

  // Use Bollinger Bands for dynamic stop loss
  let dynamicStopLoss = stopLoss;
  if (indicators?.bollingerBands) {
    dynamicStopLoss = indicators.bollingerBands.lower * 0.999;
  }

  // Override with signal data if available
  if (activeSignal) {
    stopLoss = activeSignal.stopLoss;
    takeProfit1 = activeSignal.targetPrice;
    
    const isBuy = activeSignal.type === 'buy' || activeSignal.type === 'strong_buy';
    if (isBuy) {
      takeProfit2 = Math.round(takeProfit1 * 1.005 * 100) / 100;
      takeProfit3 = Math.round(takeProfit1 * 1.01 * 100) / 100;
    } else {
      takeProfit2 = Math.round(takeProfit1 * 0.995 * 100) / 100;
      takeProfit3 = Math.round(takeProfit1 * 0.99 * 100) / 100;
    }
  }

  // Calculate entry deviation
  const entryDeviation = Math.round(((currentPrice - idealEntry) / idealEntry) * 10000) / 100;

  // Calculate risk/reward ratio
  const risk = Math.abs(currentPrice - stopLoss);
  const reward = Math.abs(takeProfit1 - currentPrice);
  const riskRewardRatio = risk > 0 ? Math.round((reward / risk) * 100) / 100 : 1;

  // Suggested position size (based on 2% risk rule)
  const riskPercent = (risk / currentPrice) * 100;
  const suggestedPositionSize = riskPercent > 0 ? Math.min(10, Math.round((2 / riskPercent) * 100) / 100) : 5;

  // Trailing stop percentage
  const trailingStopPercent = riskRewardRatio >= 2 ? 0.5 : 0.3;

  return {
    idealEntry: Math.round(idealEntry * 100) / 100,
    currentPrice: Math.round(currentPrice * 100) / 100,
    entryDeviation,
    takeProfit1: Math.round(takeProfit1 * 100) / 100,
    takeProfit2: Math.round(takeProfit2 * 100) / 100,
    takeProfit3: Math.round(takeProfit3 * 100) / 100,
    stopLoss: Math.round(stopLoss * 100) / 100,
    dynamicStopLoss: Math.round(dynamicStopLoss * 100) / 100,
    riskRewardRatio,
    suggestedPositionSize,
    trailingStopPercent,
  };
}

// ============================================================================
// Scalping Metrics
// ============================================================================

/**
 * Calculate scalping-specific metrics
 */
export function calculateScalpingMetrics(
  currentPrice: number,
  historicalData: HistoricalPriceData[],
  indicators: TechnicalIndicators | null
): ScalpingMetrics {
  // Short-term momentum
  let shortTermMomentum = 0;
  if (historicalData.length >= 5) {
    const recent = historicalData.slice(-5);
    const change = ((recent[recent.length - 1].close - recent[0].close) / recent[0].close) * 100;
    shortTermMomentum = Math.round(change * 20); // Amplify for visibility
    shortTermMomentum = Math.max(-100, Math.min(100, shortTermMomentum));
  }

  // Short-term RSI (simplified)
  let rsiShortTerm = 50;
  if (indicators?.rsi) {
    rsiShortTerm = indicators.rsi;
  }

  // Price velocity (using price history)
  let priceVelocity = 0;
  if (priceHistory.length >= 2) {
    const recent = priceHistory.slice(-5);
    const firstPrice = recent[0].price;
    const lastPrice = recent[recent.length - 1].price;
    const timeSpanSeconds = (recent[recent.length - 1].timestamp.getTime() - recent[0].timestamp.getTime()) / 1000;
    if (timeSpanSeconds > 0) {
      priceVelocity = Math.round(((lastPrice - firstPrice) / timeSpanSeconds) * 100) / 100;
    }
  }

  // Spread estimate (fixed for gold, typically 0.3-0.5 USD)
  const spreadEstimate = 0.35;

  // Liquidity score (based on volume if available)
  let liquidityScore = 70; // Default moderate liquidity
  if (historicalData.length > 0) {
    const avgVolume = historicalData.slice(-10).reduce((sum, d) => sum + d.volume, 0) / 10;
    if (avgVolume > 1000) liquidityScore = 90;
    else if (avgVolume > 500) liquidityScore = 80;
    else if (avgVolume > 100) liquidityScore = 70;
    else liquidityScore = 50;
  }

  // Optimal scalp window
  let optimalScalpWindow = 15; // Default 15 minutes
  const volatility = calculateMarketSpeed(historicalData);
  switch (volatility.speed) {
    case 'volatile':
      optimalScalpWindow = 5;
      break;
    case 'fast':
      optimalScalpWindow = 10;
      break;
    case 'moderate':
      optimalScalpWindow = 15;
      break;
    case 'slow':
      optimalScalpWindow = 30;
      break;
  }

  return {
    shortTermMomentum,
    rsiShortTerm,
    priceVelocity,
    spreadEstimate,
    liquidityScore,
    optimalScalpWindow,
  };
}

// ============================================================================
// Main Snapshot Generator
// ============================================================================

/**
 * Generate complete speculation snapshot
 */
export function generateSpeculationSnapshot(
  priceData: GoldPriceData | null,
  historicalData: HistoricalPriceData[]
): SpeculationSnapshot {
  // Default price info
  const currentPrice = priceData?.price || 2650;
  const previousPrice = priceHistory.length > 0 ? priceHistory[priceHistory.length - 1].price : currentPrice;

  // Calculate live price info
  const livePrice: LivePriceInfo = {
    currentPrice,
    previousPrice,
    change24h: priceData?.change24h || 0,
    changePercent24h: priceData?.changePercent24h || 0,
    dayHigh: Math.max(currentPrice, ...historicalData.slice(-96).map(d => d.high)), // Last 24h assuming 15min candles
    dayLow: Math.min(currentPrice, ...historicalData.slice(-96).map(d => d.low)),
    lastUpdate: priceData?.timestamp || new Date(),
    source: priceData?.source || 'Unknown',
  };

  // Add current price to history
  addPriceToHistory(currentPrice);

  // Calculate technical indicators
  const indicators = historicalData.length >= 26 
    ? calculateAllIndicators(historicalData.map(d => ({
        timestamp: d.timestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: d.volume,
      })))
    : null;

  // Generate technical signals
  const technicalSignals = indicators 
    ? generateTechnicalSignals(indicators, currentPrice)
    : [];

  // Calculate trend
  const trend = calculateTrend(currentPrice, historicalData, indicators || undefined);

  // Calculate market speed
  const marketSpeed = calculateMarketSpeed(historicalData);

  // Generate recommendation
  const recommendation = generateRecommendation({
    currentPrice,
    technicalIndicators: indicators || undefined,
    technicalSignals,
    marketData: {
      volume: historicalData.length > 0 ? historicalData[historicalData.length - 1].volume : 0,
      volatility: marketSpeed.volatilityPercent / 100,
      trend: trend.direction.includes('bullish') ? 'bullish' : 
             trend.direction.includes('bearish') ? 'bearish' : 'neutral',
    },
  });

  // Generate active signal
  const activeSignal = generateActiveSignal(currentPrice, recommendation, technicalSignals);

  // Calculate entry/exit points
  const entryExit = calculateEntryExitPoints(currentPrice, indicators, activeSignal);

  // Calculate scalping metrics
  const scalping = calculateScalpingMetrics(currentPrice, historicalData, indicators);

  return {
    livePrice,
    trend,
    marketSpeed,
    activeSignal,
    entryExit,
    scalping,
    technicalIndicators: indicators,
    technicalSignals,
    timestamp: new Date(),
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Format time remaining
 */
export function formatTimeRemaining(validUntil: Date): string {
  const now = new Date();
  const diff = validUntil.getTime() - now.getTime();

  if (diff <= 0) return 'منتهية';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours} ساعة و ${minutes} دقيقة`;
  }
  return `${minutes} دقيقة`;
}

/**
 * Get signal color based on type
 */
export function getSignalColor(type: SignalType): string {
  switch (type) {
    case 'strong_buy':
      return '#00E676';
    case 'buy':
      return '#69F0AE';
    case 'strong_sell':
      return '#FF1744';
    case 'sell':
      return '#FF5252';
    default:
      return '#FFC107';
  }
}

/**
 * Get trend arrow emoji
 */
export function getTrendArrow(direction: TrendDirection): string {
  switch (direction) {
    case 'strong_bullish':
      return '⬆️';
    case 'bullish':
      return '↗️';
    case 'strong_bearish':
      return '⬇️';
    case 'bearish':
      return '↘️';
    default:
      return '➡️';
  }
}

/**
 * Get speed color
 */
export function getSpeedColor(speed: MarketSpeed): string {
  switch (speed) {
    case 'slow':
      return '#00E676';
    case 'moderate':
      return '#FFC107';
    case 'fast':
      return '#FF9800';
    case 'volatile':
      return '#FF1744';
  }
}

