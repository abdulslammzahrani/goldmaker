/**
 * Smart Support/Resistance Service
 * خدمة اكتشاف مناطق الدعم والمقاومة الذكية
 * 
 * الخوارزمية:
 * 1. تحديد Swing Highs/Lows
 * 2. تجميع المناطق المتقاربة (Clustering)
 * 3. ترجيح بناءً على عدد اللمسات والحجم
 * 4. تحديد القوة والصلاحية الزمنية
 */

export interface CandleData {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SRZone {
  id: string;
  type: 'support' | 'resistance';
  priceLevel: number;
  priceHigh: number;
  priceLow: number;
  strength: number; // 0-100
  touches: number;
  volumeAtLevel: number;
  firstTouch: Date;
  lastTouch: Date;
  isActive: boolean;
  isBroken: boolean;
  breakCount: number;
  color: string;
  opacity: number;
}

export interface SwingPoint {
  index: number;
  price: number;
  type: 'high' | 'low';
  timestamp: number;
  volume: number;
}

export interface SRAnalysisResult {
  zones: SRZone[];
  currentSupport: SRZone | null;
  currentResistance: SRZone | null;
  nearestSupport: { zone: SRZone; distance: number; distancePercent: number } | null;
  nearestResistance: { zone: SRZone; distance: number; distancePercent: number } | null;
  pricePosition: 'at_support' | 'at_resistance' | 'between' | 'above_all' | 'below_all';
}

// Configuration
const CONFIG = {
  swingLookback: 5, // Number of candles to look back/forward for swing detection
  clusterTolerance: 0.002, // 0.2% tolerance for clustering similar levels
  minTouches: 2, // Minimum touches to consider a zone
  zoneThickness: 0.001, // Zone thickness as percentage of price
  maxZones: 10, // Maximum number of zones to track
  strengthDecayDays: 30, // Days after which strength starts decaying
  volumeWeightFactor: 0.3, // How much volume affects zone strength
  touchWeightFactor: 0.4, // How much touches affect zone strength
  recencyWeightFactor: 0.3, // How much recency affects zone strength
};

/**
 * Detect swing highs and lows in price data
 */
export function detectSwingPoints(candles: CandleData[], lookback: number = CONFIG.swingLookback): SwingPoint[] {
  const swingPoints: SwingPoint[] = [];
  
  if (candles.length < lookback * 2 + 1) {
    return swingPoints;
  }
  
  for (let i = lookback; i < candles.length - lookback; i++) {
    const currentCandle = candles[i];
    const currentHigh = currentCandle.high;
    const currentLow = currentCandle.low;
    
    // Check for swing high
    let isSwingHigh = true;
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j !== i && candles[j].high >= currentHigh) {
        isSwingHigh = false;
        break;
      }
    }
    
    if (isSwingHigh) {
      swingPoints.push({
        index: i,
        price: currentHigh,
        type: 'high',
        timestamp: typeof currentCandle.time === 'number' 
          ? currentCandle.time 
          : new Date(currentCandle.time).getTime(),
        volume: currentCandle.volume,
      });
    }
    
    // Check for swing low
    let isSwingLow = true;
    for (let j = i - lookback; j <= i + lookback; j++) {
      if (j !== i && candles[j].low <= currentLow) {
        isSwingLow = false;
        break;
      }
    }
    
    if (isSwingLow) {
      swingPoints.push({
        index: i,
        price: currentLow,
        type: 'low',
        timestamp: typeof currentCandle.time === 'number' 
          ? currentCandle.time 
          : new Date(currentCandle.time).getTime(),
        volume: currentCandle.volume,
      });
    }
  }
  
  return swingPoints;
}

/**
 * Cluster similar price levels together
 */
export function clusterLevels(
  swingPoints: SwingPoint[], 
  tolerance: number = CONFIG.clusterTolerance
): Map<number, SwingPoint[]> {
  const clusters = new Map<number, SwingPoint[]>();
  
  // Sort by price
  const sortedPoints = [...swingPoints].sort((a, b) => a.price - b.price);
  
  for (const point of sortedPoints) {
    let foundCluster = false;
    
    // Check if this point belongs to an existing cluster
    for (const [clusterPrice, clusterPoints] of clusters) {
      const priceDiff = Math.abs(point.price - clusterPrice) / clusterPrice;
      
      if (priceDiff <= tolerance) {
        clusterPoints.push(point);
        foundCluster = true;
        break;
      }
    }
    
    // Create new cluster if no match found
    if (!foundCluster) {
      clusters.set(point.price, [point]);
    }
  }
  
  return clusters;
}

/**
 * Calculate zone strength based on multiple factors
 */
export function calculateZoneStrength(
  touches: SwingPoint[],
  currentPrice: number,
  totalVolume: number
): number {
  if (touches.length === 0) return 0;
  
  // Factor 1: Number of touches (more touches = stronger)
  const touchScore = Math.min(100, (touches.length / 5) * 100) * CONFIG.touchWeightFactor;
  
  // Factor 2: Volume at this level
  const zoneVolume = touches.reduce((sum, t) => sum + t.volume, 0);
  const volumeRatio = totalVolume > 0 ? zoneVolume / totalVolume : 0;
  const volumeScore = Math.min(100, volumeRatio * 1000) * CONFIG.volumeWeightFactor;
  
  // Factor 3: Recency (more recent touches = stronger)
  const now = Date.now();
  const mostRecentTouch = Math.max(...touches.map(t => t.timestamp));
  const daysSinceTouch = (now - mostRecentTouch) / (1000 * 60 * 60 * 24);
  const recencyScore = Math.max(0, 100 - (daysSinceTouch / CONFIG.strengthDecayDays) * 100) * CONFIG.recencyWeightFactor;
  
  return Math.min(100, touchScore + volumeScore + recencyScore);
}

/**
 * Convert clusters to SR zones
 */
export function createZonesFromClusters(
  clusters: Map<number, SwingPoint[]>,
  currentPrice: number,
  totalVolume: number
): SRZone[] {
  const zones: SRZone[] = [];
  
  for (const [basePrice, points] of clusters) {
    if (points.length < CONFIG.minTouches) continue;
    
    // Calculate average price for the zone
    const avgPrice = points.reduce((sum, p) => sum + p.price, 0) / points.length;
    const minPrice = Math.min(...points.map(p => p.price));
    const maxPrice = Math.max(...points.map(p => p.price));
    
    // Determine zone type based on current price
    const type: 'support' | 'resistance' = avgPrice < currentPrice ? 'support' : 'resistance';
    
    // Calculate zone thickness
    const zoneThickness = avgPrice * CONFIG.zoneThickness;
    const priceLow = Math.min(minPrice, avgPrice - zoneThickness);
    const priceHigh = Math.max(maxPrice, avgPrice + zoneThickness);
    
    // Calculate strength
    const strength = calculateZoneStrength(points, currentPrice, totalVolume);
    
    // Calculate volume at level
    const volumeAtLevel = points.reduce((sum, p) => sum + p.volume, 0);
    
    // Determine if zone is broken
    const isBroken = type === 'support' 
      ? currentPrice < priceLow 
      : currentPrice > priceHigh;
    
    // Determine color based on type and strength
    const baseColor = type === 'support' ? '#00E676' : '#FF1744';
    const opacity = 0.2 + (strength / 100) * 0.4;
    
    zones.push({
      id: `sr-${type}-${avgPrice.toFixed(0)}`,
      type,
      priceLevel: avgPrice,
      priceHigh,
      priceLow,
      strength,
      touches: points.length,
      volumeAtLevel,
      firstTouch: new Date(Math.min(...points.map(p => p.timestamp))),
      lastTouch: new Date(Math.max(...points.map(p => p.timestamp))),
      isActive: !isBroken,
      isBroken,
      breakCount: 0,
      color: baseColor,
      opacity,
    });
  }
  
  // Sort by strength and limit
  return zones
    .sort((a, b) => b.strength - a.strength)
    .slice(0, CONFIG.maxZones);
}

/**
 * Find nearest zones to current price
 */
export function findNearestZones(
  zones: SRZone[],
  currentPrice: number
): {
  nearestSupport: { zone: SRZone; distance: number; distancePercent: number } | null;
  nearestResistance: { zone: SRZone; distance: number; distancePercent: number } | null;
} {
  const supports = zones.filter(z => z.type === 'support' && z.isActive);
  const resistances = zones.filter(z => z.type === 'resistance' && z.isActive);
  
  let nearestSupport = null;
  let nearestResistance = null;
  
  // Find nearest support (below current price)
  const supportsBelowPrice = supports.filter(s => s.priceHigh <= currentPrice);
  if (supportsBelowPrice.length > 0) {
    const nearest = supportsBelowPrice.reduce((closest, zone) => {
      const distance = currentPrice - zone.priceLevel;
      return distance < (currentPrice - closest.priceLevel) ? zone : closest;
    });
    const distance = currentPrice - nearest.priceLevel;
    nearestSupport = {
      zone: nearest,
      distance,
      distancePercent: (distance / currentPrice) * 100,
    };
  }
  
  // Find nearest resistance (above current price)
  const resistancesAbovePrice = resistances.filter(r => r.priceLow >= currentPrice);
  if (resistancesAbovePrice.length > 0) {
    const nearest = resistancesAbovePrice.reduce((closest, zone) => {
      const distance = zone.priceLevel - currentPrice;
      return distance < (closest.priceLevel - currentPrice) ? zone : closest;
    });
    const distance = nearest.priceLevel - currentPrice;
    nearestResistance = {
      zone: nearest,
      distance,
      distancePercent: (distance / currentPrice) * 100,
    };
  }
  
  return { nearestSupport, nearestResistance };
}

/**
 * Determine current price position relative to zones
 */
export function determinePricePosition(
  zones: SRZone[],
  currentPrice: number
): SRAnalysisResult['pricePosition'] {
  const activeZones = zones.filter(z => z.isActive);
  
  // Check if at a zone
  for (const zone of activeZones) {
    if (currentPrice >= zone.priceLow && currentPrice <= zone.priceHigh) {
      return zone.type === 'support' ? 'at_support' : 'at_resistance';
    }
  }
  
  const supports = activeZones.filter(z => z.type === 'support');
  const resistances = activeZones.filter(z => z.type === 'resistance');
  
  const highestSupport = supports.length > 0 
    ? Math.max(...supports.map(s => s.priceHigh)) 
    : -Infinity;
  const lowestResistance = resistances.length > 0 
    ? Math.min(...resistances.map(r => r.priceLow)) 
    : Infinity;
  
  if (currentPrice > lowestResistance) {
    return 'above_all';
  }
  
  if (currentPrice < highestSupport) {
    return 'below_all';
  }
  
  return 'between';
}

/**
 * Main analysis function
 */
export function analyzeSupportsResistances(
  candles: CandleData[],
  currentPrice?: number
): SRAnalysisResult {
  if (candles.length < 20) {
    return {
      zones: [],
      currentSupport: null,
      currentResistance: null,
      nearestSupport: null,
      nearestResistance: null,
      pricePosition: 'between',
    };
  }
  
  const price = currentPrice || candles[candles.length - 1].close;
  const totalVolume = candles.reduce((sum, c) => sum + c.volume, 0);
  
  // Step 1: Detect swing points
  const swingPoints = detectSwingPoints(candles);
  
  // Step 2: Cluster similar levels
  const clusters = clusterLevels(swingPoints);
  
  // Step 3: Create zones from clusters
  const zones = createZonesFromClusters(clusters, price, totalVolume);
  
  // Step 4: Find nearest zones
  const { nearestSupport, nearestResistance } = findNearestZones(zones, price);
  
  // Step 5: Determine price position
  const pricePosition = determinePricePosition(zones, price);
  
  // Find current support/resistance (if price is at one)
  let currentSupport = null;
  let currentResistance = null;
  
  for (const zone of zones) {
    if (price >= zone.priceLow && price <= zone.priceHigh) {
      if (zone.type === 'support') {
        currentSupport = zone;
      } else {
        currentResistance = zone;
      }
    }
  }
  
  return {
    zones,
    currentSupport,
    currentResistance,
    nearestSupport,
    nearestResistance,
    pricePosition,
  };
}

/**
 * Get zone color with opacity for rendering
 */
export function getZoneRenderColor(zone: SRZone): string {
  const baseColor = zone.type === 'support' ? '0, 230, 118' : '255, 23, 68';
  return `rgba(${baseColor}, ${zone.opacity})`;
}

/**
 * Get zone border color
 */
export function getZoneBorderColor(zone: SRZone): string {
  return zone.type === 'support' ? '#00E676' : '#FF1744';
}

/**
 * Get descriptive text for zone
 */
export function getZoneDescription(zone: SRZone, lang: 'en' | 'ar' = 'ar'): string {
  const strengthText = zone.strength >= 80 ? (lang === 'ar' ? 'قوي جداً' : 'Very Strong') :
                       zone.strength >= 60 ? (lang === 'ar' ? 'قوي' : 'Strong') :
                       zone.strength >= 40 ? (lang === 'ar' ? 'متوسط' : 'Moderate') :
                       (lang === 'ar' ? 'ضعيف' : 'Weak');
  
  const typeText = zone.type === 'support' 
    ? (lang === 'ar' ? 'دعم' : 'Support')
    : (lang === 'ar' ? 'مقاومة' : 'Resistance');
  
  if (lang === 'ar') {
    return `${typeText} ${strengthText} (${zone.touches} لمسات) عند $${zone.priceLevel.toFixed(2)}`;
  }
  
  return `${strengthText} ${typeText} (${zone.touches} touches) at $${zone.priceLevel.toFixed(2)}`;
}

/**
 * Generate mock candle data for development/testing
 * توليد بيانات شموع وهمية للتطوير
 */
export function generateMockCandleData(
  basePrice: number = 2650, 
  count: number = 50,
  volatility: number = 0.003
): CandleData[] {
  const candles: CandleData[] = [];
  const now = Date.now();
  const intervalMs = 60000; // 1 minute intervals
  
  let currentPrice = basePrice;
  
  // Generate candles with realistic price movement
  for (let i = 0; i < count; i++) {
    // Random walk with slight upward/downward bias
    const trend = Math.sin(i / 10) * 0.001; // Oscillating trend
    const randomChange = (Math.random() - 0.5) * 2 * volatility * currentPrice;
    const trendChange = trend * currentPrice;
    
    const open = currentPrice;
    const close = open + randomChange + trendChange;
    
    // High and Low are based on open/close with some extension
    const range = Math.abs(close - open);
    const extension = range * (0.5 + Math.random() * 0.5);
    
    const high = Math.max(open, close) + extension;
    const low = Math.min(open, close) - extension;
    
    // Volume varies randomly
    const volume = 1000 + Math.random() * 2000;
    
    candles.push({
      time: now - (count - i) * intervalMs,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume: Math.round(volume),
    });
    
    currentPrice = close;
  }
  
  // Add some swing highs and lows for S/R detection
  // Create a few notable highs
  if (candles.length > 10) {
    candles[10].high = basePrice * 1.01;
    candles[10].close = basePrice * 1.008;
  }
  if (candles.length > 25) {
    candles[25].high = basePrice * 1.012;
    candles[25].close = basePrice * 1.01;
  }
  if (candles.length > 40) {
    candles[40].high = basePrice * 1.015;
    candles[40].close = basePrice * 1.013;
  }
  
  // Create a few notable lows
  if (candles.length > 15) {
    candles[15].low = basePrice * 0.99;
    candles[15].close = basePrice * 0.992;
  }
  if (candles.length > 30) {
    candles[30].low = basePrice * 0.988;
    candles[30].close = basePrice * 0.99;
  }
  if (candles.length > 45) {
    candles[45].low = basePrice * 0.985;
    candles[45].close = basePrice * 0.987;
  }
  
  return candles;
}

