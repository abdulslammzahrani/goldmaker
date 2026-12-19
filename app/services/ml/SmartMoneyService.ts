/**
 * Smart Money Concepts Service
 * خدمة مفاهيم الأموال الذكية
 * 
 * المكونات:
 * - Order Blocks (OB): تحديد آخر شمعة قبل حركة قوية
 * - Fair Value Gaps (FVG): فجوات السعر غير المملوءة
 * - Break of Structure (BOS): كسر الهيكل
 * - Change of Character (CHoCH): تغير الطابع
 * - Liquidity Pools: مناطق تجمع السيولة
 */

import { CandleData, SwingPoint, detectSwingPoints } from './SmartSRService';

// ============================================================================
// Types
// ============================================================================

export interface OrderBlock {
  id: string;
  type: 'bullish' | 'bearish';
  high: number;
  low: number;
  midPrice: number;
  candleIndex: number;
  timestamp: number;
  strength: number; // 0-100
  isMitigated: boolean;
  mitigatedAt?: number;
  color: string;
  opacity: number;
}

export interface FairValueGap {
  id: string;
  type: 'bullish' | 'bearish';
  high: number;
  low: number;
  size: number;
  sizePercent: number;
  candleIndex: number;
  timestamp: number;
  isFilled: boolean;
  fillPercent: number;
  color: string;
  opacity: number;
}

export interface StructureBreak {
  id: string;
  type: 'bos' | 'choch'; // Break of Structure or Change of Character
  direction: 'bullish' | 'bearish';
  brokenLevel: number;
  candleIndex: number;
  timestamp: number;
  significance: number; // 0-100
  color: string;
}

export interface LiquidityPool {
  id: string;
  type: 'buy_side' | 'sell_side';
  priceLevel: number;
  strength: number; // 0-100
  isSwept: boolean;
  sweptAt?: number;
  equalHighsLows: number; // Number of equal highs/lows
  color: string;
  opacity: number;
}

export interface SMCAnalysisResult {
  orderBlocks: OrderBlock[];
  fairValueGaps: FairValueGap[];
  structureBreaks: StructureBreak[];
  liquidityPools: LiquidityPool[];
  currentTrend: 'bullish' | 'bearish' | 'ranging';
  lastBOS: StructureBreak | null;
  lastCHoCH: StructureBreak | null;
  activeOrderBlocks: OrderBlock[];
  unfilledFVGs: FairValueGap[];
}

// ============================================================================
// Configuration
// ============================================================================

const CONFIG = {
  orderBlock: {
    minImpulseMove: 0.003, // 0.3% minimum impulse move
    maxAge: 100, // Maximum candles age for OB
    minStrength: 30,
  },
  fvg: {
    minGapSize: 0.001, // 0.1% minimum gap size
    fillThreshold: 0.9, // 90% filled = considered filled
  },
  structure: {
    swingLookback: 5,
    significanceThreshold: 40,
  },
  liquidity: {
    equalTolerance: 0.0005, // 0.05% tolerance for equal highs/lows
    minEqualCount: 2,
  },
};

// ============================================================================
// Order Blocks Detection
// ============================================================================

/**
 * Detect Order Blocks in price data
 * Order Block = Last opposing candle before a strong impulse move
 */
export function detectOrderBlocks(candles: CandleData[]): OrderBlock[] {
  const orderBlocks: OrderBlock[] = [];
  
  if (candles.length < 10) return orderBlocks;
  
  for (let i = 2; i < candles.length - 1; i++) {
    const prevCandle = candles[i - 1];
    const currentCandle = candles[i];
    const nextCandle = candles[i + 1];
    
    // Calculate impulse move
    const impulseUp = (nextCandle.close - currentCandle.close) / currentCandle.close;
    const impulseDown = (currentCandle.close - nextCandle.close) / currentCandle.close;
    
    // Bullish Order Block: Bearish candle before bullish impulse
    if (impulseUp >= CONFIG.orderBlock.minImpulseMove && prevCandle.close < prevCandle.open) {
      const strength = Math.min(100, (impulseUp / CONFIG.orderBlock.minImpulseMove) * 30 + 40);
      
      // Check if OB has been mitigated (price returned to it)
      let isMitigated = false;
      let mitigatedAt: number | undefined;
      
      for (let j = i + 2; j < candles.length; j++) {
        if (candles[j].low <= prevCandle.high) {
          isMitigated = true;
          mitigatedAt = typeof candles[j].time === 'number' 
            ? (candles[j].time as number) 
            : new Date(candles[j].time).getTime();
          break;
        }
      }
      
      orderBlocks.push({
        id: `ob-bull-${i}`,
        type: 'bullish',
        high: prevCandle.high,
        low: prevCandle.low,
        midPrice: (prevCandle.high + prevCandle.low) / 2,
        candleIndex: i - 1,
        timestamp: typeof prevCandle.time === 'number' 
          ? prevCandle.time 
          : new Date(prevCandle.time).getTime(),
        strength,
        isMitigated,
        mitigatedAt,
        color: '#00E676',
        opacity: isMitigated ? 0.2 : 0.4,
      });
    }
    
    // Bearish Order Block: Bullish candle before bearish impulse
    if (impulseDown >= CONFIG.orderBlock.minImpulseMove && prevCandle.close > prevCandle.open) {
      const strength = Math.min(100, (impulseDown / CONFIG.orderBlock.minImpulseMove) * 30 + 40);
      
      // Check if OB has been mitigated
      let isMitigated = false;
      let mitigatedAt: number | undefined;
      
      for (let j = i + 2; j < candles.length; j++) {
        if (candles[j].high >= prevCandle.low) {
          isMitigated = true;
          mitigatedAt = typeof candles[j].time === 'number' 
            ? (candles[j].time as number) 
            : new Date(candles[j].time).getTime();
          break;
        }
      }
      
      orderBlocks.push({
        id: `ob-bear-${i}`,
        type: 'bearish',
        high: prevCandle.high,
        low: prevCandle.low,
        midPrice: (prevCandle.high + prevCandle.low) / 2,
        candleIndex: i - 1,
        timestamp: typeof prevCandle.time === 'number' 
          ? prevCandle.time 
          : new Date(prevCandle.time).getTime(),
        strength,
        isMitigated,
        mitigatedAt,
        color: '#FF1744',
        opacity: isMitigated ? 0.2 : 0.4,
      });
    }
  }
  
  // Filter to keep only the most relevant OBs
  return orderBlocks
    .filter(ob => ob.strength >= CONFIG.orderBlock.minStrength)
    .slice(-20); // Keep last 20
}

// ============================================================================
// Fair Value Gaps Detection
// ============================================================================

/**
 * Detect Fair Value Gaps (Imbalances)
 * FVG = Gap between candle 1's high/low and candle 3's low/high
 */
export function detectFairValueGaps(candles: CandleData[]): FairValueGap[] {
  const fvgs: FairValueGap[] = [];
  
  if (candles.length < 3) return fvgs;
  
  for (let i = 2; i < candles.length; i++) {
    const candle1 = candles[i - 2];
    const candle2 = candles[i - 1];
    const candle3 = candles[i];
    
    // Bullish FVG: Gap between candle1 high and candle3 low
    if (candle3.low > candle1.high) {
      const gapSize = candle3.low - candle1.high;
      const gapPercent = gapSize / candle2.close;
      
      if (gapPercent >= CONFIG.fvg.minGapSize) {
        // Check fill percentage
        let fillPercent = 0;
        for (let j = i + 1; j < candles.length; j++) {
          if (candles[j].low <= candle1.high) {
            fillPercent = 1;
            break;
          } else if (candles[j].low < candle3.low) {
            fillPercent = Math.max(fillPercent, (candle3.low - candles[j].low) / gapSize);
          }
        }
        
        fvgs.push({
          id: `fvg-bull-${i}`,
          type: 'bullish',
          high: candle3.low,
          low: candle1.high,
          size: gapSize,
          sizePercent: gapPercent * 100,
          candleIndex: i - 1,
          timestamp: typeof candle2.time === 'number' 
            ? candle2.time 
            : new Date(candle2.time).getTime(),
          isFilled: fillPercent >= CONFIG.fvg.fillThreshold,
          fillPercent: fillPercent * 100,
          color: '#00BCD4',
          opacity: fillPercent >= CONFIG.fvg.fillThreshold ? 0.15 : 0.35,
        });
      }
    }
    
    // Bearish FVG: Gap between candle1 low and candle3 high
    if (candle3.high < candle1.low) {
      const gapSize = candle1.low - candle3.high;
      const gapPercent = gapSize / candle2.close;
      
      if (gapPercent >= CONFIG.fvg.minGapSize) {
        // Check fill percentage
        let fillPercent = 0;
        for (let j = i + 1; j < candles.length; j++) {
          if (candles[j].high >= candle1.low) {
            fillPercent = 1;
            break;
          } else if (candles[j].high > candle3.high) {
            fillPercent = Math.max(fillPercent, (candles[j].high - candle3.high) / gapSize);
          }
        }
        
        fvgs.push({
          id: `fvg-bear-${i}`,
          type: 'bearish',
          high: candle1.low,
          low: candle3.high,
          size: gapSize,
          sizePercent: gapPercent * 100,
          candleIndex: i - 1,
          timestamp: typeof candle2.time === 'number' 
            ? candle2.time 
            : new Date(candle2.time).getTime(),
          isFilled: fillPercent >= CONFIG.fvg.fillThreshold,
          fillPercent: fillPercent * 100,
          color: '#FF9800',
          opacity: fillPercent >= CONFIG.fvg.fillThreshold ? 0.15 : 0.35,
        });
      }
    }
  }
  
  return fvgs.slice(-15); // Keep last 15
}

// ============================================================================
// Structure Breaks Detection (BOS & CHoCH)
// ============================================================================

/**
 * Detect Break of Structure and Change of Character
 */
export function detectStructureBreaks(candles: CandleData[]): StructureBreak[] {
  const breaks: StructureBreak[] = [];
  const swingPoints = detectSwingPoints(candles, CONFIG.structure.swingLookback);
  
  if (swingPoints.length < 3) return breaks;
  
  // Track trend
  let currentTrend: 'bullish' | 'bearish' = 'bullish';
  
  // Find swing highs and lows
  const swingHighs = swingPoints.filter(p => p.type === 'high');
  const swingLows = swingPoints.filter(p => p.type === 'low');
  
  // Determine initial trend from first swings
  if (swingHighs.length >= 2 && swingLows.length >= 2) {
    const lastHigh = swingHighs[swingHighs.length - 1];
    const prevHigh = swingHighs[swingHighs.length - 2];
    const lastLow = swingLows[swingLows.length - 1];
    const prevLow = swingLows[swingLows.length - 2];
    
    // Higher highs and higher lows = bullish
    // Lower highs and lower lows = bearish
    if (lastHigh.price > prevHigh.price && lastLow.price > prevLow.price) {
      currentTrend = 'bullish';
    } else if (lastHigh.price < prevHigh.price && lastLow.price < prevLow.price) {
      currentTrend = 'bearish';
    }
  }
  
  // Analyze each swing point for breaks
  for (let i = 2; i < swingPoints.length; i++) {
    const current = swingPoints[i];
    const prev = swingPoints[i - 1];
    const prevPrev = swingPoints[i - 2];
    
    // Check for Break of Structure (continuation)
    if (currentTrend === 'bullish' && current.type === 'high') {
      // In bullish trend, breaking previous high is BOS
      const prevHighSwing = swingHighs.find(h => h.index < current.index);
      if (prevHighSwing && current.price > prevHighSwing.price) {
        breaks.push({
          id: `bos-bull-${current.index}`,
          type: 'bos',
          direction: 'bullish',
          brokenLevel: prevHighSwing.price,
          candleIndex: current.index,
          timestamp: current.timestamp,
          significance: calculateBreakSignificance(current.price, prevHighSwing.price),
          color: '#00E676',
        });
      }
    }
    
    if (currentTrend === 'bearish' && current.type === 'low') {
      // In bearish trend, breaking previous low is BOS
      const prevLowSwing = swingLows.find(l => l.index < current.index);
      if (prevLowSwing && current.price < prevLowSwing.price) {
        breaks.push({
          id: `bos-bear-${current.index}`,
          type: 'bos',
          direction: 'bearish',
          brokenLevel: prevLowSwing.price,
          candleIndex: current.index,
          timestamp: current.timestamp,
          significance: calculateBreakSignificance(prevLowSwing.price, current.price),
          color: '#FF1744',
        });
      }
    }
    
    // Check for Change of Character (reversal)
    if (currentTrend === 'bullish' && current.type === 'low') {
      // In bullish trend, breaking previous low is CHoCH (potential reversal)
      const prevLowSwing = swingLows.find(l => l.index < current.index);
      if (prevLowSwing && current.price < prevLowSwing.price) {
        breaks.push({
          id: `choch-bear-${current.index}`,
          type: 'choch',
          direction: 'bearish',
          brokenLevel: prevLowSwing.price,
          candleIndex: current.index,
          timestamp: current.timestamp,
          significance: calculateBreakSignificance(prevLowSwing.price, current.price),
          color: '#FF9800',
        });
        currentTrend = 'bearish';
      }
    }
    
    if (currentTrend === 'bearish' && current.type === 'high') {
      // In bearish trend, breaking previous high is CHoCH (potential reversal)
      const prevHighSwing = swingHighs.find(h => h.index < current.index);
      if (prevHighSwing && current.price > prevHighSwing.price) {
        breaks.push({
          id: `choch-bull-${current.index}`,
          type: 'choch',
          direction: 'bullish',
          brokenLevel: prevHighSwing.price,
          candleIndex: current.index,
          timestamp: current.timestamp,
          significance: calculateBreakSignificance(current.price, prevHighSwing.price),
          color: '#7C4DFF',
        });
        currentTrend = 'bullish';
      }
    }
  }
  
  return breaks.filter(b => b.significance >= CONFIG.structure.significanceThreshold);
}

function calculateBreakSignificance(price1: number, price2: number): number {
  const breakPercent = Math.abs(price1 - price2) / Math.min(price1, price2);
  return Math.min(100, breakPercent * 1000);
}

// ============================================================================
// Liquidity Pools Detection
// ============================================================================

/**
 * Detect Liquidity Pools (Equal Highs/Lows)
 */
export function detectLiquidityPools(candles: CandleData[]): LiquidityPool[] {
  const pools: LiquidityPool[] = [];
  
  if (candles.length < 10) return pools;
  
  const tolerance = CONFIG.liquidity.equalTolerance;
  
  // Find equal highs (sell-side liquidity)
  const highs = candles.map((c, i) => ({ price: c.high, index: i, time: c.time }));
  const equalHighGroups = findEqualLevels(highs, tolerance);
  
  for (const group of equalHighGroups) {
    if (group.length >= CONFIG.liquidity.minEqualCount) {
      const avgPrice = group.reduce((sum, g) => sum + g.price, 0) / group.length;
      const lastIndex = Math.max(...group.map(g => g.index));
      
      // Check if swept
      let isSwept = false;
      let sweptAt: number | undefined;
      for (let i = lastIndex + 1; i < candles.length; i++) {
        if (candles[i].high > avgPrice) {
          isSwept = true;
          sweptAt = typeof candles[i].time === 'number' 
            ? (candles[i].time as number) 
            : new Date(candles[i].time).getTime();
          break;
        }
      }
      
      pools.push({
        id: `liq-sell-${lastIndex}`,
        type: 'sell_side',
        priceLevel: avgPrice,
        strength: Math.min(100, group.length * 25),
        isSwept,
        sweptAt,
        equalHighsLows: group.length,
        color: '#FF1744',
        opacity: isSwept ? 0.2 : 0.4,
      });
    }
  }
  
  // Find equal lows (buy-side liquidity)
  const lows = candles.map((c, i) => ({ price: c.low, index: i, time: c.time }));
  const equalLowGroups = findEqualLevels(lows, tolerance);
  
  for (const group of equalLowGroups) {
    if (group.length >= CONFIG.liquidity.minEqualCount) {
      const avgPrice = group.reduce((sum, g) => sum + g.price, 0) / group.length;
      const lastIndex = Math.max(...group.map(g => g.index));
      
      // Check if swept
      let isSwept = false;
      let sweptAt: number | undefined;
      for (let i = lastIndex + 1; i < candles.length; i++) {
        if (candles[i].low < avgPrice) {
          isSwept = true;
          sweptAt = typeof candles[i].time === 'number' 
            ? (candles[i].time as number) 
            : new Date(candles[i].time).getTime();
          break;
        }
      }
      
      pools.push({
        id: `liq-buy-${lastIndex}`,
        type: 'buy_side',
        priceLevel: avgPrice,
        strength: Math.min(100, group.length * 25),
        isSwept,
        sweptAt,
        equalHighsLows: group.length,
        color: '#00E676',
        opacity: isSwept ? 0.2 : 0.4,
      });
    }
  }
  
  return pools.slice(-10);
}

function findEqualLevels(
  levels: { price: number; index: number; time: string | number }[],
  tolerance: number
): { price: number; index: number; time: string | number }[][] {
  const groups: { price: number; index: number; time: string | number }[][] = [];
  const used = new Set<number>();
  
  for (let i = 0; i < levels.length; i++) {
    if (used.has(i)) continue;
    
    const group = [levels[i]];
    used.add(i);
    
    for (let j = i + 1; j < levels.length; j++) {
      if (used.has(j)) continue;
      
      const diff = Math.abs(levels[i].price - levels[j].price) / levels[i].price;
      if (diff <= tolerance) {
        group.push(levels[j]);
        used.add(j);
      }
    }
    
    if (group.length >= CONFIG.liquidity.minEqualCount) {
      groups.push(group);
    }
  }
  
  return groups;
}

// ============================================================================
// Main Analysis Function
// ============================================================================

/**
 * Perform full Smart Money Concepts analysis
 */
export function analyzeSMC(candles: CandleData[]): SMCAnalysisResult {
  if (candles.length < 20) {
    return {
      orderBlocks: [],
      fairValueGaps: [],
      structureBreaks: [],
      liquidityPools: [],
      currentTrend: 'ranging',
      lastBOS: null,
      lastCHoCH: null,
      activeOrderBlocks: [],
      unfilledFVGs: [],
    };
  }
  
  // Detect all components
  const orderBlocks = detectOrderBlocks(candles);
  const fairValueGaps = detectFairValueGaps(candles);
  const structureBreaks = detectStructureBreaks(candles);
  const liquidityPools = detectLiquidityPools(candles);
  
  // Determine current trend from structure breaks
  const bosBreaks = structureBreaks.filter(b => b.type === 'bos');
  const chochBreaks = structureBreaks.filter(b => b.type === 'choch');
  
  let currentTrend: 'bullish' | 'bearish' | 'ranging' = 'ranging';
  const lastBOS = bosBreaks.length > 0 ? bosBreaks[bosBreaks.length - 1] : null;
  const lastCHoCH = chochBreaks.length > 0 ? chochBreaks[chochBreaks.length - 1] : null;
  
  if (lastCHoCH) {
    currentTrend = lastCHoCH.direction;
  } else if (lastBOS) {
    currentTrend = lastBOS.direction;
  }
  
  // Filter active OBs and unfilled FVGs
  const activeOrderBlocks = orderBlocks.filter(ob => !ob.isMitigated);
  const unfilledFVGs = fairValueGaps.filter(fvg => !fvg.isFilled);
  
  return {
    orderBlocks,
    fairValueGaps,
    structureBreaks,
    liquidityPools,
    currentTrend,
    lastBOS,
    lastCHoCH,
    activeOrderBlocks,
    unfilledFVGs,
  };
}

// ============================================================================
// Helper Functions for Display
// ============================================================================

export function getOrderBlockLabel(ob: OrderBlock, lang: 'en' | 'ar' = 'ar'): string {
  const type = ob.type === 'bullish' 
    ? (lang === 'ar' ? 'صاعد' : 'Bullish')
    : (lang === 'ar' ? 'هابط' : 'Bearish');
  const status = ob.isMitigated 
    ? (lang === 'ar' ? 'مستخدم' : 'Mitigated')
    : (lang === 'ar' ? 'نشط' : 'Active');
  
  if (lang === 'ar') {
    return `Order Block ${type} (${status})`;
  }
  return `${type} OB (${status})`;
}

export function getFVGLabel(fvg: FairValueGap, lang: 'en' | 'ar' = 'ar'): string {
  const type = fvg.type === 'bullish' 
    ? (lang === 'ar' ? 'صاعدة' : 'Bullish')
    : (lang === 'ar' ? 'هابطة' : 'Bearish');
  const filled = fvg.isFilled 
    ? (lang === 'ar' ? 'ممتلئة' : 'Filled')
    : `${fvg.fillPercent.toFixed(0)}%`;
  
  if (lang === 'ar') {
    return `فجوة ${type} (${filled})`;
  }
  return `${type} FVG (${filled})`;
}

export function getStructureBreakLabel(sb: StructureBreak, lang: 'en' | 'ar' = 'ar'): string {
  const type = sb.type === 'bos' 
    ? (lang === 'ar' ? 'كسر هيكل' : 'BOS')
    : (lang === 'ar' ? 'تغير طابع' : 'CHoCH');
  const dir = sb.direction === 'bullish' 
    ? (lang === 'ar' ? '↑' : '↑')
    : (lang === 'ar' ? '↓' : '↓');
  
  return `${type} ${dir}`;
}

export function getLiquidityPoolLabel(lp: LiquidityPool, lang: 'en' | 'ar' = 'ar'): string {
  const type = lp.type === 'buy_side' 
    ? (lang === 'ar' ? 'سيولة شراء' : 'Buy Liquidity')
    : (lang === 'ar' ? 'سيولة بيع' : 'Sell Liquidity');
  const status = lp.isSwept 
    ? (lang === 'ar' ? 'تم جمعها' : 'Swept')
    : (lang === 'ar' ? 'نشطة' : 'Active');
  
  return `${type} (${status})`;
}







