/**
 * Fibonacci Service
 * خدمة فيبوناتشي الذكية للرسم التلقائي
 * 
 * الميزات:
 * - Auto-detect Swings للرسم التلقائي
 * - Retracement levels: 0.236, 0.382, 0.5, 0.618, 0.786
 * - Extension levels: 1.272, 1.618, 2.618
 * - تحديد المستوى الحالي والمتوقع
 */

import { CandleData, SwingPoint, detectSwingPoints } from './SmartSRService';

// ============================================================================
// Types
// ============================================================================

export interface FibonacciLevel {
  ratio: number;
  price: number;
  label: string;
  type: 'retracement' | 'extension';
  isKey: boolean; // Golden ratio levels (0.382, 0.5, 0.618)
  color: string;
}

export interface FibonacciSetup {
  id: string;
  type: 'bullish' | 'bearish';
  startPoint: { price: number; index: number; timestamp: number };
  endPoint: { price: number; index: number; timestamp: number };
  levels: FibonacciLevel[];
  goldenZone: { high: number; low: number };
  currentLevel: FibonacciLevel | null;
  priceInGoldenZone: boolean;
  strength: number; // 0-100 based on swing significance
}

export interface FibonacciAnalysisResult {
  primarySetup: FibonacciSetup | null;
  secondarySetup: FibonacciSetup | null;
  allSetups: FibonacciSetup[];
  currentPrice: number;
  nearestLevel: { level: FibonacciLevel; distance: number; distancePercent: number } | null;
  potentialTargets: FibonacciLevel[];
  retraceRecommendation: string;
  retraceRecommendationAr: string;
}

// ============================================================================
// Configuration
// ============================================================================

const RETRACEMENT_LEVELS = [
  { ratio: 0, label: '0%', isKey: false },
  { ratio: 0.236, label: '23.6%', isKey: false },
  { ratio: 0.382, label: '38.2%', isKey: true },
  { ratio: 0.5, label: '50%', isKey: true },
  { ratio: 0.618, label: '61.8%', isKey: true },
  { ratio: 0.786, label: '78.6%', isKey: false },
  { ratio: 1, label: '100%', isKey: false },
];

const EXTENSION_LEVELS = [
  { ratio: 1.272, label: '127.2%', isKey: false },
  { ratio: 1.414, label: '141.4%', isKey: false },
  { ratio: 1.618, label: '161.8%', isKey: true },
  { ratio: 2, label: '200%', isKey: false },
  { ratio: 2.618, label: '261.8%', isKey: true },
];

const CONFIG = {
  swingLookback: 5,
  minSwingSize: 0.005, // 0.5% minimum swing size
  maxSetups: 3,
  goldenZoneLow: 0.5,
  goldenZoneHigh: 0.618,
};

// ============================================================================
// Core Functions
// ============================================================================

/**
 * Calculate Fibonacci levels between two points
 */
export function calculateFibLevels(
  startPrice: number,
  endPrice: number,
  type: 'bullish' | 'bearish'
): FibonacciLevel[] {
  const levels: FibonacciLevel[] = [];
  const range = Math.abs(endPrice - startPrice);
  
  // Retracement levels
  for (const level of RETRACEMENT_LEVELS) {
    let price: number;
    
    if (type === 'bullish') {
      // In bullish setup (swing low to high), retracement goes down from high
      price = endPrice - (range * level.ratio);
    } else {
      // In bearish setup (swing high to low), retracement goes up from low
      price = endPrice + (range * level.ratio);
    }
    
    levels.push({
      ratio: level.ratio,
      price,
      label: level.label,
      type: 'retracement',
      isKey: level.isKey,
      color: getFibColor(level.ratio, 'retracement'),
    });
  }
  
  // Extension levels
  for (const level of EXTENSION_LEVELS) {
    let price: number;
    
    if (type === 'bullish') {
      // Extensions go beyond the high
      price = startPrice + (range * level.ratio);
    } else {
      // Extensions go beyond the low
      price = startPrice - (range * level.ratio);
    }
    
    levels.push({
      ratio: level.ratio,
      price,
      label: level.label,
      type: 'extension',
      isKey: level.isKey,
      color: getFibColor(level.ratio, 'extension'),
    });
  }
  
  return levels.sort((a, b) => type === 'bullish' ? b.price - a.price : a.price - b.price);
}

/**
 * Get color for Fibonacci level
 */
function getFibColor(ratio: number, type: 'retracement' | 'extension'): string {
  if (type === 'extension') {
    if (ratio === 1.618) return '#F5C518';
    if (ratio === 2.618) return '#FF9800';
    return '#7C4DFF';
  }
  
  // Retracement colors
  if (ratio === 0 || ratio === 1) return '#52525b';
  if (ratio === 0.382) return '#00BCD4';
  if (ratio === 0.5) return '#F5C518';
  if (ratio === 0.618) return '#00E676';
  if (ratio === 0.786) return '#FF9800';
  return '#71717a';
}

/**
 * Find significant swings for Fibonacci setup
 */
export function findSignificantSwings(
  candles: CandleData[],
  lookback: number = CONFIG.swingLookback
): { high: SwingPoint; low: SwingPoint }[] {
  const swingPoints = detectSwingPoints(candles, lookback);
  const setups: { high: SwingPoint; low: SwingPoint }[] = [];
  
  if (swingPoints.length < 2) return setups;
  
  // Find swing high-low pairs
  const highs = swingPoints.filter(p => p.type === 'high');
  const lows = swingPoints.filter(p => p.type === 'low');
  
  // Create pairs from most recent swings
  for (let i = Math.min(highs.length, lows.length) - 1; i >= 0; i--) {
    const high = highs[i];
    const low = lows[i];
    
    if (!high || !low) continue;
    
    // Validate minimum swing size
    const swingSize = Math.abs(high.price - low.price) / Math.min(high.price, low.price);
    if (swingSize >= CONFIG.minSwingSize) {
      setups.push({ high, low });
    }
  }
  
  return setups.slice(0, CONFIG.maxSetups);
}

/**
 * Create Fibonacci setup from swing points
 */
export function createFibSetup(
  swingHigh: SwingPoint,
  swingLow: SwingPoint,
  currentPrice: number,
  id: string
): FibonacciSetup {
  // Determine if bullish or bearish based on which came first
  const isBullish = swingLow.index < swingHigh.index;
  const type: 'bullish' | 'bearish' = isBullish ? 'bullish' : 'bearish';
  
  const startPoint = isBullish 
    ? { price: swingLow.price, index: swingLow.index, timestamp: swingLow.timestamp }
    : { price: swingHigh.price, index: swingHigh.index, timestamp: swingHigh.timestamp };
  
  const endPoint = isBullish
    ? { price: swingHigh.price, index: swingHigh.index, timestamp: swingHigh.timestamp }
    : { price: swingLow.price, index: swingLow.index, timestamp: swingLow.timestamp };
  
  const levels = calculateFibLevels(startPoint.price, endPoint.price, type);
  
  // Calculate golden zone
  const range = Math.abs(endPoint.price - startPoint.price);
  let goldenZone: { high: number; low: number };
  
  if (type === 'bullish') {
    goldenZone = {
      high: endPoint.price - (range * CONFIG.goldenZoneLow),
      low: endPoint.price - (range * CONFIG.goldenZoneHigh),
    };
  } else {
    goldenZone = {
      high: endPoint.price + (range * CONFIG.goldenZoneHigh),
      low: endPoint.price + (range * CONFIG.goldenZoneLow),
    };
  }
  
  // Find current level
  const retracementLevels = levels.filter(l => l.type === 'retracement');
  let currentLevel: FibonacciLevel | null = null;
  
  for (let i = 0; i < retracementLevels.length - 1; i++) {
    const upperLevel = retracementLevels[i];
    const lowerLevel = retracementLevels[i + 1];
    
    if (type === 'bullish') {
      if (currentPrice <= upperLevel.price && currentPrice >= lowerLevel.price) {
        currentLevel = lowerLevel; // Price is retracing to this level
        break;
      }
    } else {
      if (currentPrice >= upperLevel.price && currentPrice <= lowerLevel.price) {
        currentLevel = lowerLevel;
        break;
      }
    }
  }
  
  // Check if price is in golden zone
  const priceInGoldenZone = type === 'bullish'
    ? currentPrice <= goldenZone.high && currentPrice >= goldenZone.low
    : currentPrice >= goldenZone.low && currentPrice <= goldenZone.high;
  
  // Calculate strength based on swing size
  const swingPercent = (Math.abs(endPoint.price - startPoint.price) / startPoint.price) * 100;
  const strength = Math.min(100, swingPercent * 10);
  
  return {
    id,
    type,
    startPoint,
    endPoint,
    levels,
    goldenZone,
    currentLevel,
    priceInGoldenZone,
    strength,
  };
}

/**
 * Find nearest Fibonacci level to current price
 */
export function findNearestLevel(
  levels: FibonacciLevel[],
  currentPrice: number
): { level: FibonacciLevel; distance: number; distancePercent: number } | null {
  if (levels.length === 0) return null;
  
  let nearest = levels[0];
  let minDistance = Math.abs(currentPrice - levels[0].price);
  
  for (const level of levels) {
    const distance = Math.abs(currentPrice - level.price);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = level;
    }
  }
  
  return {
    level: nearest,
    distance: minDistance,
    distancePercent: (minDistance / currentPrice) * 100,
  };
}

/**
 * Get potential price targets based on Fibonacci
 */
export function getPotentialTargets(
  setup: FibonacciSetup,
  currentPrice: number
): FibonacciLevel[] {
  const targets: FibonacciLevel[] = [];
  
  for (const level of setup.levels) {
    if (setup.type === 'bullish') {
      // In bullish setup, targets are above current price
      if (level.price > currentPrice && level.type === 'extension') {
        targets.push(level);
      }
      // Also include untested retracement levels below if price is retracing
      if (level.price < currentPrice && level.type === 'retracement' && level.ratio > 0) {
        targets.push(level);
      }
    } else {
      // In bearish setup, targets are below current price
      if (level.price < currentPrice && level.type === 'extension') {
        targets.push(level);
      }
      if (level.price > currentPrice && level.type === 'retracement' && level.ratio > 0) {
        targets.push(level);
      }
    }
  }
  
  return targets.filter(t => t.isKey).slice(0, 3);
}

/**
 * Generate retracement recommendation
 */
export function generateRetraceRecommendation(
  setup: FibonacciSetup,
  currentPrice: number
): { en: string; ar: string } {
  if (!setup) {
    return {
      en: 'No significant Fibonacci setup detected',
      ar: 'لا يوجد نمط فيبوناتشي مهم',
    };
  }
  
  if (setup.priceInGoldenZone) {
    if (setup.type === 'bullish') {
      return {
        en: 'Price in Golden Zone (50-61.8%) - Potential bullish reversal area',
        ar: 'السعر في المنطقة الذهبية (50-61.8%) - منطقة انعكاس صعودي محتمل',
      };
    } else {
      return {
        en: 'Price in Golden Zone (50-61.8%) - Potential bearish reversal area',
        ar: 'السعر في المنطقة الذهبية (50-61.8%) - منطقة انعكاس هبوطي محتمل',
      };
    }
  }
  
  if (setup.currentLevel) {
    return {
      en: `Price at ${setup.currentLevel.label} Fibonacci level`,
      ar: `السعر عند مستوى فيبوناتشي ${setup.currentLevel.label}`,
    };
  }
  
  // Check extensions
  const extensions = setup.levels.filter(l => l.type === 'extension');
  for (const ext of extensions) {
    const diff = Math.abs(currentPrice - ext.price) / currentPrice;
    if (diff < 0.002) {
      return {
        en: `Price at ${ext.label} Fibonacci extension - Major target reached`,
        ar: `السعر عند امتداد فيبوناتشي ${ext.label} - هدف رئيسي`,
      };
    }
  }
  
  return {
    en: `${setup.type === 'bullish' ? 'Bullish' : 'Bearish'} Fibonacci setup active`,
    ar: `نمط فيبوناتشي ${setup.type === 'bullish' ? 'صاعد' : 'هابط'} نشط`,
  };
}

// ============================================================================
// Main Analysis Function
// ============================================================================

/**
 * Perform full Fibonacci analysis
 */
export function analyzeFibonacci(
  candles: CandleData[],
  currentPrice?: number
): FibonacciAnalysisResult {
  const price = currentPrice || (candles.length > 0 ? candles[candles.length - 1].close : 0);
  
  if (candles.length < 20 || price === 0) {
    return {
      primarySetup: null,
      secondarySetup: null,
      allSetups: [],
      currentPrice: price,
      nearestLevel: null,
      potentialTargets: [],
      retraceRecommendation: 'Insufficient data for Fibonacci analysis',
      retraceRecommendationAr: 'بيانات غير كافية لتحليل فيبوناتشي',
    };
  }
  
  // Find significant swings
  const swingPairs = findSignificantSwings(candles);
  
  // Create setups
  const allSetups: FibonacciSetup[] = [];
  
  for (let i = 0; i < swingPairs.length; i++) {
    const { high, low } = swingPairs[i];
    const setup = createFibSetup(high, low, price, `fib-${i}`);
    allSetups.push(setup);
  }
  
  // Sort by strength
  allSetups.sort((a, b) => b.strength - a.strength);
  
  const primarySetup = allSetups[0] || null;
  const secondarySetup = allSetups[1] || null;
  
  // Find nearest level from primary setup
  let nearestLevel = null;
  if (primarySetup) {
    nearestLevel = findNearestLevel(primarySetup.levels, price);
  }
  
  // Get potential targets
  let potentialTargets: FibonacciLevel[] = [];
  if (primarySetup) {
    potentialTargets = getPotentialTargets(primarySetup, price);
  }
  
  // Generate recommendation
  const recommendation = primarySetup 
    ? generateRetraceRecommendation(primarySetup, price)
    : { en: 'No Fibonacci setup', ar: 'لا يوجد نمط فيبوناتشي' };
  
  return {
    primarySetup,
    secondarySetup,
    allSetups,
    currentPrice: price,
    nearestLevel,
    potentialTargets,
    retraceRecommendation: recommendation.en,
    retraceRecommendationAr: recommendation.ar,
  };
}

// ============================================================================
// Helper Functions for Display
// ============================================================================

/**
 * Get Fibonacci level style for rendering
 */
export function getFibLevelStyle(level: FibonacciLevel): {
  color: string;
  strokeWidth: number;
  dashArray: string;
  opacity: number;
} {
  return {
    color: level.color,
    strokeWidth: level.isKey ? 2 : 1,
    dashArray: level.type === 'extension' ? '8 4' : level.isKey ? '0' : '4 4',
    opacity: level.isKey ? 0.9 : 0.6,
  };
}

/**
 * Get golden zone style
 */
export function getGoldenZoneStyle(type: 'bullish' | 'bearish'): {
  fillColor: string;
  borderColor: string;
  opacity: number;
} {
  return {
    fillColor: type === 'bullish' ? '#00E676' : '#FF1744',
    borderColor: type === 'bullish' ? '#00E676' : '#FF1744',
    opacity: 0.15,
  };
}

/**
 * Format Fibonacci level for display
 */
export function formatFibLevel(level: FibonacciLevel, lang: 'en' | 'ar' = 'ar'): string {
  const typeLabel = level.type === 'extension' 
    ? (lang === 'ar' ? 'امتداد' : 'Ext')
    : (lang === 'ar' ? 'تصحيح' : 'Ret');
  
  return `${level.label} ${typeLabel} - $${level.price.toFixed(2)}`;
}







