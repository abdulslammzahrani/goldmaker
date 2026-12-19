/**
 * Volume Profile Service
 * خدمة تحليل ملف الحجم
 * 
 * التحليلات:
 * - POC (Point of Control): أعلى نقطة حجم
 * - Value Area High/Low
 * - Volume Nodes (HVN/LVN)
 * - Delta Volume (Buy vs Sell)
 */

import { CandleData } from './SmartSRService';

// ============================================================================
// Types
// ============================================================================

export interface VolumeNode {
  priceLevel: number;
  volume: number;
  volumePercent: number;
  type: 'hvn' | 'lvn' | 'normal'; // High Volume Node, Low Volume Node
  buyVolume: number;
  sellVolume: number;
  delta: number; // buyVolume - sellVolume
  deltaPercent: number;
  color: string;
}

export interface VolumeProfile {
  nodes: VolumeNode[];
  poc: VolumeNode; // Point of Control
  valueAreaHigh: number;
  valueAreaLow: number;
  valueAreaPercent: number;
  totalVolume: number;
  totalBuyVolume: number;
  totalSellVolume: number;
  overallDelta: number;
  overallDeltaPercent: number;
  priceRange: { high: number; low: number };
  resolution: number; // Price step between nodes
}

export interface VolumeAnalysisResult {
  profile: VolumeProfile;
  currentPriceZone: 'above_vah' | 'at_vah' | 'in_value_area' | 'at_val' | 'below_val' | 'at_poc';
  nearestHVN: { node: VolumeNode; distance: number } | null;
  nearestLVN: { node: VolumeNode; distance: number } | null;
  volumeBias: 'bullish' | 'bearish' | 'neutral';
  interpretation: string;
  interpretationAr: string;
}

// ============================================================================
// Configuration
// ============================================================================

const CONFIG = {
  defaultResolution: 24, // Number of price levels
  valueAreaPercent: 0.7, // 70% of volume for value area
  hvnThreshold: 1.5, // 1.5x average volume = HVN
  lvnThreshold: 0.5, // 0.5x average volume = LVN
  pocProximity: 0.002, // 0.2% to consider "at POC"
};

// ============================================================================
// Core Functions
// ============================================================================

/**
 * Build volume profile from candle data
 */
export function buildVolumeProfile(
  candles: CandleData[],
  resolution: number = CONFIG.defaultResolution
): VolumeProfile {
  if (candles.length === 0) {
    return createEmptyProfile();
  }
  
  // Find price range
  const high = Math.max(...candles.map(c => c.high));
  const low = Math.min(...candles.map(c => c.low));
  const range = high - low;
  const step = range / resolution;
  
  // Initialize nodes
  const nodes: VolumeNode[] = [];
  for (let i = 0; i < resolution; i++) {
    const priceLevel = low + (step * i) + (step / 2); // Center of price level
    nodes.push({
      priceLevel,
      volume: 0,
      volumePercent: 0,
      type: 'normal',
      buyVolume: 0,
      sellVolume: 0,
      delta: 0,
      deltaPercent: 0,
      color: '#7C4DFF',
    });
  }
  
  // Distribute volume to nodes
  let totalVolume = 0;
  let totalBuyVolume = 0;
  let totalSellVolume = 0;
  
  for (const candle of candles) {
    const candleVolume = candle.volume;
    const isBullish = candle.close >= candle.open;
    
    // Estimate buy/sell volume based on candle direction
    const buyVol = isBullish ? candleVolume * 0.6 : candleVolume * 0.4;
    const sellVol = candleVolume - buyVol;
    
    totalVolume += candleVolume;
    totalBuyVolume += buyVol;
    totalSellVolume += sellVol;
    
    // Distribute to price levels within candle range
    for (const node of nodes) {
      const nodeHigh = node.priceLevel + step / 2;
      const nodeLow = node.priceLevel - step / 2;
      
      // Check if candle overlaps with this node
      if (candle.high >= nodeLow && candle.low <= nodeHigh) {
        // Calculate overlap
        const overlapHigh = Math.min(candle.high, nodeHigh);
        const overlapLow = Math.max(candle.low, nodeLow);
        const candleRange = candle.high - candle.low || 1;
        const overlapPercent = (overlapHigh - overlapLow) / candleRange;
        
        const volumeContribution = candleVolume * overlapPercent;
        node.volume += volumeContribution;
        node.buyVolume += buyVol * overlapPercent;
        node.sellVolume += sellVol * overlapPercent;
      }
    }
  }
  
  // Calculate percentages and classify nodes
  const avgVolume = totalVolume / resolution;
  
  for (const node of nodes) {
    node.volumePercent = totalVolume > 0 ? (node.volume / totalVolume) * 100 : 0;
    node.delta = node.buyVolume - node.sellVolume;
    node.deltaPercent = node.volume > 0 ? (node.delta / node.volume) * 100 : 0;
    
    // Classify node type
    if (node.volume >= avgVolume * CONFIG.hvnThreshold) {
      node.type = 'hvn';
      node.color = '#00E676';
    } else if (node.volume <= avgVolume * CONFIG.lvnThreshold) {
      node.type = 'lvn';
      node.color = '#FF9800';
    } else {
      node.type = 'normal';
      node.color = node.delta > 0 ? '#00BCD4' : '#FF5252';
    }
  }
  
  // Find POC (Point of Control)
  const poc = nodes.reduce((max, node) => 
    node.volume > max.volume ? node : max, nodes[0]);
  
  // Calculate Value Area (70% of volume around POC)
  const { valueAreaHigh, valueAreaLow } = calculateValueArea(nodes, poc, CONFIG.valueAreaPercent);
  
  // Calculate overall delta
  const overallDelta = totalBuyVolume - totalSellVolume;
  const overallDeltaPercent = totalVolume > 0 ? (overallDelta / totalVolume) * 100 : 0;
  
  return {
    nodes,
    poc,
    valueAreaHigh,
    valueAreaLow,
    valueAreaPercent: CONFIG.valueAreaPercent * 100,
    totalVolume,
    totalBuyVolume,
    totalSellVolume,
    overallDelta,
    overallDeltaPercent,
    priceRange: { high, low },
    resolution,
  };
}

/**
 * Calculate Value Area (area containing 70% of volume)
 */
function calculateValueArea(
  nodes: VolumeNode[],
  poc: VolumeNode,
  targetPercent: number
): { valueAreaHigh: number; valueAreaLow: number } {
  const totalVolume = nodes.reduce((sum, n) => sum + n.volume, 0);
  const targetVolume = totalVolume * targetPercent;
  
  const pocIndex = nodes.findIndex(n => n.priceLevel === poc.priceLevel);
  let currentVolume = poc.volume;
  let highIndex = pocIndex;
  let lowIndex = pocIndex;
  
  // Expand outward from POC until we capture target volume
  while (currentVolume < targetVolume && (highIndex < nodes.length - 1 || lowIndex > 0)) {
    const upVolume = highIndex < nodes.length - 1 ? nodes[highIndex + 1].volume : 0;
    const downVolume = lowIndex > 0 ? nodes[lowIndex - 1].volume : 0;
    
    // Add the side with more volume first
    if (upVolume >= downVolume && highIndex < nodes.length - 1) {
      highIndex++;
      currentVolume += upVolume;
    } else if (lowIndex > 0) {
      lowIndex--;
      currentVolume += downVolume;
    } else if (highIndex < nodes.length - 1) {
      highIndex++;
      currentVolume += upVolume;
    }
  }
  
  const step = nodes.length > 1 ? (nodes[1].priceLevel - nodes[0].priceLevel) : 0;
  
  return {
    valueAreaHigh: nodes[highIndex].priceLevel + step / 2,
    valueAreaLow: nodes[lowIndex].priceLevel - step / 2,
  };
}

/**
 * Create empty profile when no data
 */
function createEmptyProfile(): VolumeProfile {
  return {
    nodes: [],
    poc: {
      priceLevel: 0,
      volume: 0,
      volumePercent: 0,
      type: 'normal',
      buyVolume: 0,
      sellVolume: 0,
      delta: 0,
      deltaPercent: 0,
      color: '#7C4DFF',
    },
    valueAreaHigh: 0,
    valueAreaLow: 0,
    valueAreaPercent: 70,
    totalVolume: 0,
    totalBuyVolume: 0,
    totalSellVolume: 0,
    overallDelta: 0,
    overallDeltaPercent: 0,
    priceRange: { high: 0, low: 0 },
    resolution: CONFIG.defaultResolution,
  };
}

/**
 * Find nearest volume node of a specific type
 */
export function findNearestNode(
  nodes: VolumeNode[],
  currentPrice: number,
  type: 'hvn' | 'lvn'
): { node: VolumeNode; distance: number } | null {
  const filteredNodes = nodes.filter(n => n.type === type);
  
  if (filteredNodes.length === 0) return null;
  
  let nearest = filteredNodes[0];
  let minDistance = Math.abs(currentPrice - filteredNodes[0].priceLevel);
  
  for (const node of filteredNodes) {
    const distance = Math.abs(currentPrice - node.priceLevel);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = node;
    }
  }
  
  return { node: nearest, distance: minDistance };
}

/**
 * Determine current price zone
 */
export function determinePriceZone(
  profile: VolumeProfile,
  currentPrice: number
): VolumeAnalysisResult['currentPriceZone'] {
  const pocProximity = profile.poc.priceLevel * CONFIG.pocProximity;
  
  if (Math.abs(currentPrice - profile.poc.priceLevel) <= pocProximity) {
    return 'at_poc';
  }
  
  if (currentPrice > profile.valueAreaHigh) {
    if (Math.abs(currentPrice - profile.valueAreaHigh) <= pocProximity) {
      return 'at_vah';
    }
    return 'above_vah';
  }
  
  if (currentPrice < profile.valueAreaLow) {
    if (Math.abs(currentPrice - profile.valueAreaLow) <= pocProximity) {
      return 'at_val';
    }
    return 'below_val';
  }
  
  return 'in_value_area';
}

/**
 * Generate interpretation
 */
export function generateInterpretation(
  profile: VolumeProfile,
  zone: VolumeAnalysisResult['currentPriceZone'],
  volumeBias: 'bullish' | 'bearish' | 'neutral'
): { en: string; ar: string } {
  const biasText = volumeBias === 'bullish' 
    ? { en: 'bullish', ar: 'صاعد' }
    : volumeBias === 'bearish' 
    ? { en: 'bearish', ar: 'هابط' }
    : { en: 'neutral', ar: 'محايد' };
  
  switch (zone) {
    case 'at_poc':
      return {
        en: `Price at POC ($${profile.poc.priceLevel.toFixed(2)}) - High volume equilibrium area. Volume bias: ${biasText.en}`,
        ar: `السعر عند نقطة التحكم ($${profile.poc.priceLevel.toFixed(2)}) - منطقة توازن حجم مرتفع. الميل: ${biasText.ar}`,
      };
    case 'above_vah':
      return {
        en: `Price above Value Area High - Potential pullback zone. Volume bias: ${biasText.en}`,
        ar: `السعر فوق منطقة القيمة العليا - منطقة تراجع محتمل. الميل: ${biasText.ar}`,
      };
    case 'below_val':
      return {
        en: `Price below Value Area Low - Potential bounce zone. Volume bias: ${biasText.en}`,
        ar: `السعر تحت منطقة القيمة الدنيا - منطقة ارتداد محتمل. الميل: ${biasText.ar}`,
      };
    case 'at_vah':
      return {
        en: `Price at Value Area High ($${profile.valueAreaHigh.toFixed(2)}) - Key resistance level`,
        ar: `السعر عند منطقة القيمة العليا ($${profile.valueAreaHigh.toFixed(2)}) - مستوى مقاومة رئيسي`,
      };
    case 'at_val':
      return {
        en: `Price at Value Area Low ($${profile.valueAreaLow.toFixed(2)}) - Key support level`,
        ar: `السعر عند منطقة القيمة الدنيا ($${profile.valueAreaLow.toFixed(2)}) - مستوى دعم رئيسي`,
      };
    case 'in_value_area':
      return {
        en: `Price within Value Area - Fair value zone. Volume bias: ${biasText.en}`,
        ar: `السعر داخل منطقة القيمة - منطقة السعر العادل. الميل: ${biasText.ar}`,
      };
    default:
      return {
        en: 'Volume profile analysis active',
        ar: 'تحليل ملف الحجم نشط',
      };
  }
}

// ============================================================================
// Main Analysis Function
// ============================================================================

/**
 * Perform full volume profile analysis
 */
export function analyzeVolumeProfile(
  candles: CandleData[],
  currentPrice?: number,
  resolution?: number
): VolumeAnalysisResult {
  const price = currentPrice || (candles.length > 0 ? candles[candles.length - 1].close : 0);
  
  if (candles.length < 10) {
    return {
      profile: createEmptyProfile(),
      currentPriceZone: 'in_value_area',
      nearestHVN: null,
      nearestLVN: null,
      volumeBias: 'neutral',
      interpretation: 'Insufficient data for volume profile',
      interpretationAr: 'بيانات غير كافية لملف الحجم',
    };
  }
  
  // Build profile
  const profile = buildVolumeProfile(candles, resolution);
  
  // Determine price zone
  const currentPriceZone = determinePriceZone(profile, price);
  
  // Find nearest nodes
  const nearestHVN = findNearestNode(profile.nodes, price, 'hvn');
  const nearestLVN = findNearestNode(profile.nodes, price, 'lvn');
  
  // Determine volume bias
  let volumeBias: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (profile.overallDeltaPercent > 10) {
    volumeBias = 'bullish';
  } else if (profile.overallDeltaPercent < -10) {
    volumeBias = 'bearish';
  }
  
  // Generate interpretation
  const interpretation = generateInterpretation(profile, currentPriceZone, volumeBias);
  
  return {
    profile,
    currentPriceZone,
    nearestHVN,
    nearestLVN,
    volumeBias,
    interpretation: interpretation.en,
    interpretationAr: interpretation.ar,
  };
}

// ============================================================================
// Helper Functions for Display
// ============================================================================

/**
 * Get node bar width for rendering (as percentage of max)
 */
export function getNodeBarWidth(node: VolumeNode, maxVolume: number): number {
  return maxVolume > 0 ? (node.volume / maxVolume) * 100 : 0;
}

/**
 * Get node color based on delta
 */
export function getNodeColor(node: VolumeNode): string {
  if (node.type === 'hvn') return '#00E676';
  if (node.type === 'lvn') return '#FF9800';
  return node.delta > 0 ? '#00BCD4' : '#FF5252';
}

/**
 * Format volume for display
 */
export function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  }
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  return volume.toFixed(0);
}

/**
 * Get value area style
 */
export function getValueAreaStyle(): {
  fillColor: string;
  borderColor: string;
  opacity: number;
} {
  return {
    fillColor: '#7C4DFF',
    borderColor: '#7C4DFF',
    opacity: 0.1,
  };
}

/**
 * Get POC style
 */
export function getPOCStyle(): {
  color: string;
  strokeWidth: number;
  dashArray: string;
} {
  return {
    color: '#F5C518',
    strokeWidth: 2,
    dashArray: '0',
  };
}







