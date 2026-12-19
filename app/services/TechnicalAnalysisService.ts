/**
 * Technical Analysis Service
 * خدمة التحليل الفني للمؤشرات والأنماط
 */

export interface PriceData {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number; // Relative Strength Index (0-100)
  macd: {
    macd: number;
    signal: number;
    histogram: number;
  };
  sma: {
    sma20: number;
    sma50: number;
    sma200: number;
  };
  ema: {
    ema12: number;
    ema26: number;
  };
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
  supportResistance: {
    support: number[];
    resistance: number[];
  };
  candlePatterns: string[];
  trend: 'bullish' | 'bearish' | 'neutral';
}

export interface TechnicalSignal {
  type: 'buy' | 'sell' | 'hold';
  strength: 'weak' | 'moderate' | 'strong' | 'very_strong';
  indicator: string;
  value: number;
  description: string;
  descriptionAr: string;
}

/**
 * حساب RSI (Relative Strength Index)
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50; // Default neutral

  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  const gains = changes.filter(c => c > 0);
  const losses = changes.filter(c => c < 0).map(c => Math.abs(c));

  if (gains.length === 0 && losses.length === 0) return 50;

  const avgGain = gains.reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.reduce((a, b) => a + b, 0) / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return Math.round(rsi * 100) / 100;
}

/**
 * حساب MACD
 */
export function calculateMACD(prices: number[]): { macd: number; signal: number; histogram: number } {
  if (prices.length < 26) {
    return { macd: 0, signal: 0, histogram: 0 };
  }

  // Calculate EMA12 and EMA26
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);

  const macd = ema12 - ema26;

  // Signal line (9-period EMA of MACD)
  // Simplified: use average of recent MACD values
  const recentMacd = prices.slice(-9).map((_, i) => {
    const p = prices.slice(0, prices.length - 9 + i + 1);
    const e12 = calculateEMA(p, 12);
    const e26 = calculateEMA(p, 26);
    return e12 - e26;
  });
  const signal = recentMacd.reduce((a, b) => a + b, 0) / recentMacd.length;

  const histogram = macd - signal;

  return {
    macd: Math.round(macd * 100) / 100,
    signal: Math.round(signal * 100) / 100,
    histogram: Math.round(histogram * 100) / 100,
  };
}

/**
 * حساب EMA (Exponential Moving Average)
 */
export function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return Math.round(ema * 100) / 100;
}

/**
 * حساب SMA (Simple Moving Average)
 */
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];
  const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
  return Math.round((sum / period) * 100) / 100;
}

/**
 * حساب Bollinger Bands
 */
export function calculateBollingerBands(prices: number[], period: number = 20, stdDev: number = 2): {
  upper: number;
  middle: number;
  lower: number;
} {
  if (prices.length < period) {
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    return { upper: avg, middle: avg, lower: avg };
  }

  const sma = calculateSMA(prices, period);
  const recentPrices = prices.slice(-period);

  // Calculate standard deviation
  const variance = recentPrices.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
  const standardDeviation = Math.sqrt(variance);

  return {
    upper: Math.round((sma + standardDeviation * stdDev) * 100) / 100,
    middle: Math.round(sma * 100) / 100,
    lower: Math.round((sma - standardDeviation * stdDev) * 100) / 100,
  };
}

/**
 * تحديد مستويات الدعم والمقاومة
 */
export function findSupportResistance(prices: PriceData[]): {
  support: number[];
  resistance: number[];
} {
  if (prices.length < 20) {
    const avg = prices.reduce((sum, p) => sum + p.close, 0) / prices.length;
    return { support: [avg * 0.98], resistance: [avg * 1.02] };
  }

  const highs = prices.map(p => p.high);
  const lows = prices.map(p => p.low);

  // Find local maxima (resistance) and minima (support)
  const resistance: number[] = [];
  const support: number[] = [];

  for (let i = 2; i < prices.length - 2; i++) {
    // Resistance (local high)
    if (highs[i] > highs[i - 1] && highs[i] > highs[i - 2] &&
        highs[i] > highs[i + 1] && highs[i] > highs[i + 2]) {
      resistance.push(highs[i]);
    }
    // Support (local low)
    if (lows[i] < lows[i - 1] && lows[i] < lows[i - 2] &&
        lows[i] < lows[i + 1] && lows[i] < lows[i + 2]) {
      support.push(lows[i]);
    }
  }

  // Remove duplicates and sort
  const uniqueResistance = [...new Set(resistance)].sort((a, b) => b - a).slice(0, 3);
  const uniqueSupport = [...new Set(support)].sort((a, b) => a - b).slice(0, 3);

  return {
    support: uniqueSupport.map(v => Math.round(v * 100) / 100),
    resistance: uniqueResistance.map(v => Math.round(v * 100) / 100),
  };
}

/**
 * اكتشاف أنماط الشموع
 */
export function detectCandlePatterns(prices: PriceData[]): string[] {
  if (prices.length < 3) return [];

  const patterns: string[] = [];
  const recent = prices.slice(-3);

  // Hammer
  if (recent.length >= 1) {
    const candle = recent[recent.length - 1];
    const body = Math.abs(candle.close - candle.open);
    const lowerShadow = Math.min(candle.open, candle.close) - candle.low;
    const upperShadow = candle.high - Math.max(candle.open, candle.close);

    if (lowerShadow > body * 2 && upperShadow < body * 0.5 && candle.close > candle.open) {
      patterns.push('Hammer');
    }
  }

  // Engulfing
  if (recent.length >= 2) {
    const prev = recent[recent.length - 2];
    const curr = recent[recent.length - 1];

    // Bullish Engulfing
    if (prev.close < prev.open && curr.close > curr.open &&
        curr.open < prev.close && curr.close > prev.open) {
      patterns.push('Bullish Engulfing');
    }
    // Bearish Engulfing
    if (prev.close > prev.open && curr.close < curr.open &&
        curr.open > prev.close && curr.close < prev.open) {
      patterns.push('Bearish Engulfing');
    }
  }

  // Doji
  if (recent.length >= 1) {
    const candle = recent[recent.length - 1];
    const body = Math.abs(candle.close - candle.open);
    const range = candle.high - candle.low;

    if (body < range * 0.1) {
      patterns.push('Doji');
    }
  }

  return patterns;
}

/**
 * حساب جميع المؤشرات الفنية
 */
export function calculateAllIndicators(priceData: PriceData[]): TechnicalIndicators {
  const closes = priceData.map(p => p.close);

  const rsi = calculateRSI(closes);
  const macd = calculateMACD(closes);
  const sma = {
    sma20: calculateSMA(closes, 20),
    sma50: calculateSMA(closes, 50),
    sma200: calculateSMA(closes, 200),
  };
  const ema = {
    ema12: calculateEMA(closes, 12),
    ema26: calculateEMA(closes, 26),
  };
  const bollingerBands = calculateBollingerBands(closes);
  const supportResistance = findSupportResistance(priceData);
  const candlePatterns = detectCandlePatterns(priceData);

  // Determine trend
  let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (sma.sma20 > sma.sma50 && sma.sma50 > sma.sma200) {
    trend = 'bullish';
  } else if (sma.sma20 < sma.sma50 && sma.sma50 < sma.sma200) {
    trend = 'bearish';
  }

  return {
    rsi,
    macd,
    sma,
    ema,
    bollingerBands,
    supportResistance,
    candlePatterns,
    trend,
  };
}

/**
 * توليد إشارات فنية بناءً على المؤشرات
 */
export function generateTechnicalSignals(
  indicators: TechnicalIndicators,
  currentPrice: number
): TechnicalSignal[] {
  const signals: TechnicalSignal[] = [];

  // RSI Signals
  if (indicators.rsi < 30) {
    signals.push({
      type: 'buy',
      strength: indicators.rsi < 20 ? 'very_strong' : 'strong',
      indicator: 'RSI',
      value: indicators.rsi,
      description: 'Oversold condition - potential buy signal',
      descriptionAr: 'حالة بيع مفرط - إشارة شراء محتملة',
    });
  } else if (indicators.rsi > 70) {
    signals.push({
      type: 'sell',
      strength: indicators.rsi > 80 ? 'very_strong' : 'strong',
      indicator: 'RSI',
      value: indicators.rsi,
      description: 'Overbought condition - potential sell signal',
      descriptionAr: 'حالة شراء مفرط - إشارة بيع محتملة',
    });
  }

  // MACD Signals
  if (indicators.macd.macd > indicators.macd.signal && indicators.macd.histogram > 0) {
    signals.push({
      type: 'buy',
      strength: Math.abs(indicators.macd.histogram) > 5 ? 'strong' : 'moderate',
      indicator: 'MACD',
      value: indicators.macd.histogram,
      description: 'MACD bullish crossover',
      descriptionAr: 'تقاطع MACD صعودي',
    });
  } else if (indicators.macd.macd < indicators.macd.signal && indicators.macd.histogram < 0) {
    signals.push({
      type: 'sell',
      strength: Math.abs(indicators.macd.histogram) > 5 ? 'strong' : 'moderate',
      indicator: 'MACD',
      value: indicators.macd.histogram,
      description: 'MACD bearish crossover',
      descriptionAr: 'تقاطع MACD هبوطي',
    });
  }

  // Bollinger Bands Signals
  if (currentPrice < indicators.bollingerBands.lower) {
    signals.push({
      type: 'buy',
      strength: 'moderate',
      indicator: 'Bollinger Bands',
      value: currentPrice,
      description: 'Price below lower band - potential bounce',
      descriptionAr: 'السعر تحت النطاق السفلي - ارتداد محتمل',
    });
  } else if (currentPrice > indicators.bollingerBands.upper) {
    signals.push({
      type: 'sell',
      strength: 'moderate',
      indicator: 'Bollinger Bands',
      value: currentPrice,
      description: 'Price above upper band - potential reversal',
      descriptionAr: 'السعر فوق النطاق العلوي - انعكاس محتمل',
    });
  }

  // Trend Signals
  if (indicators.trend === 'bullish' && currentPrice > indicators.sma.sma20) {
    signals.push({
      type: 'buy',
      strength: 'moderate',
      indicator: 'Trend',
      value: currentPrice,
      description: 'Bullish trend confirmed',
      descriptionAr: 'اتجاه صعودي مؤكد',
    });
  } else if (indicators.trend === 'bearish' && currentPrice < indicators.sma.sma20) {
    signals.push({
      type: 'sell',
      strength: 'moderate',
      indicator: 'Trend',
      value: currentPrice,
      description: 'Bearish trend confirmed',
      descriptionAr: 'اتجاه هبوطي مؤكد',
    });
  }

  // Candle Pattern Signals
  indicators.candlePatterns.forEach(pattern => {
    if (pattern.includes('Bullish') || pattern === 'Hammer') {
      signals.push({
        type: 'buy',
        strength: 'weak',
        indicator: 'Candle Pattern',
        value: 0,
        description: `${pattern} pattern detected`,
        descriptionAr: `تم اكتشاف نمط ${pattern}`,
      });
    } else if (pattern.includes('Bearish')) {
      signals.push({
        type: 'sell',
        strength: 'weak',
        indicator: 'Candle Pattern',
        value: 0,
        description: `${pattern} pattern detected`,
        descriptionAr: `تم اكتشاف نمط ${pattern}`,
      });
    }
  });

  return signals;
}



























