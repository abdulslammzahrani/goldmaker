/**
 * Volume Profile Layer Component
 * مكون طبقة ملف الحجم
 * 
 * - Histogram جانبي
 * - POC مميز
 * - Value Area
 */

import { useMemo } from 'react';
import { ReferenceArea, ReferenceLine, Bar } from 'recharts';
import { 
  VolumeProfile, 
  VolumeNode,
  getNodeColor,
  getNodeBarWidth,
  formatVolume,
  getValueAreaStyle,
  getPOCStyle 
} from '../../services/ml/VolumeProfileService';

// ============================================================================
// Volume Profile Reference Lines
// ============================================================================

interface VolumeProfileLayerProps {
  profile: VolumeProfile | null;
  yAxisId?: string;
  showPOC?: boolean;
  showValueArea?: boolean;
  showHVN?: boolean;
  showLVN?: boolean;
}

export function VolumeProfileLayer({
  profile,
  yAxisId = 'right',
  showPOC = true,
  showValueArea = true,
  showHVN = true,
  showLVN = true,
}: VolumeProfileLayerProps) {
  if (!profile || profile.nodes.length === 0) return null;

  const pocStyle = getPOCStyle();
  const vaStyle = getValueAreaStyle();

  const hvnNodes = profile.nodes.filter(n => n.type === 'hvn');
  const lvnNodes = profile.nodes.filter(n => n.type === 'lvn');

  return (
    <>
      {/* Value Area */}
      {showValueArea && (
        <ReferenceArea
          yAxisId={yAxisId}
          y1={profile.valueAreaLow}
          y2={profile.valueAreaHigh}
          fill={vaStyle.fillColor}
          stroke={vaStyle.borderColor}
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.4}
          fillOpacity={vaStyle.opacity}
        />
      )}

      {/* Point of Control */}
      {showPOC && (
        <ReferenceLine
          yAxisId={yAxisId}
          y={profile.poc.priceLevel}
          stroke={pocStyle.color}
          strokeWidth={pocStyle.strokeWidth}
          strokeDasharray={pocStyle.dashArray}
          label={{
            value: `POC $${profile.poc.priceLevel.toFixed(0)}`,
            position: 'right',
            fill: pocStyle.color,
            fontSize: 10,
            fontFamily: 'monospace',
            fontWeight: 'bold',
          }}
        />
      )}

      {/* High Volume Nodes */}
      {showHVN && hvnNodes.slice(0, 3).map((node, idx) => (
        <ReferenceLine
          key={`hvn-${idx}`}
          yAxisId={yAxisId}
          y={node.priceLevel}
          stroke="#00E676"
          strokeWidth={1}
          strokeDasharray="2 4"
          strokeOpacity={0.5}
        />
      ))}

      {/* Low Volume Nodes */}
      {showLVN && lvnNodes.slice(0, 3).map((node, idx) => (
        <ReferenceLine
          key={`lvn-${idx}`}
          yAxisId={yAxisId}
          y={node.priceLevel}
          stroke="#FF9800"
          strokeWidth={1}
          strokeDasharray="2 4"
          strokeOpacity={0.4}
        />
      ))}

      {/* Value Area Boundaries */}
      {showValueArea && (
        <>
          <ReferenceLine
            yAxisId={yAxisId}
            y={profile.valueAreaHigh}
            stroke={vaStyle.borderColor}
            strokeWidth={1}
            strokeDasharray="8 4"
            strokeOpacity={0.6}
            label={{
              value: 'VAH',
              position: 'left',
              fill: vaStyle.borderColor,
              fontSize: 9,
            }}
          />
          <ReferenceLine
            yAxisId={yAxisId}
            y={profile.valueAreaLow}
            stroke={vaStyle.borderColor}
            strokeWidth={1}
            strokeDasharray="8 4"
            strokeOpacity={0.6}
            label={{
              value: 'VAL',
              position: 'left',
              fill: vaStyle.borderColor,
              fontSize: 9,
            }}
          />
        </>
      )}
    </>
  );
}

// ============================================================================
// Volume Profile Histogram (Side Panel)
// ============================================================================

interface VolumeHistogramProps {
  profile: VolumeProfile;
  height?: number;
  width?: number;
  lang?: 'en' | 'ar';
  currentPrice?: number;
  onNodeClick?: (node: VolumeNode) => void;
}

export function VolumeHistogram({
  profile,
  height = 300,
  width = 80,
  lang = 'ar',
  currentPrice,
  onNodeClick,
}: VolumeHistogramProps) {
  const maxVolume = useMemo(() => {
    return Math.max(...profile.nodes.map(n => n.volume));
  }, [profile.nodes]);

  const nodeHeight = height / profile.nodes.length;

  return (
    <div 
      className="bg-zinc-900/80 backdrop-blur-xl rounded-lg border border-zinc-800/50 overflow-hidden"
      style={{ width, height }}
    >
      <div className="relative h-full">
        {profile.nodes.map((node, idx) => {
          const barWidth = getNodeBarWidth(node, maxVolume);
          const isPOC = node.priceLevel === profile.poc.priceLevel;
          const isAtPrice = currentPrice && 
            Math.abs(node.priceLevel - currentPrice) < (profile.priceRange.high - profile.priceRange.low) / profile.resolution;

          return (
            <button
              key={idx}
              onClick={() => onNodeClick?.(node)}
              className="absolute left-0 right-0 flex items-center transition-all hover:bg-white/5"
              style={{
                top: (profile.nodes.length - 1 - idx) * nodeHeight,
                height: nodeHeight,
              }}
            >
              {/* Volume Bar */}
              <div
                className="h-[80%] rounded-r transition-all"
                style={{
                  width: `${barWidth}%`,
                  backgroundColor: getNodeColor(node),
                  opacity: isPOC ? 1 : 0.7,
                  boxShadow: isPOC ? `0 0 8px ${getNodeColor(node)}` : 'none',
                }}
              />
              
              {/* Current Price Indicator */}
              {isAtPrice && (
                <div className="absolute right-0 w-1 h-full bg-white animate-pulse" />
              )}
              
              {/* POC Indicator */}
              {isPOC && (
                <div 
                  className="absolute left-0 w-1 h-full bg-[#F5C518]"
                  style={{ boxShadow: '0 0 8px #F5C518' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// Volume Profile Summary Panel
// ============================================================================

interface VolumeProfileSummaryProps {
  profile: VolumeProfile;
  currentPriceZone: string;
  volumeBias: 'bullish' | 'bearish' | 'neutral';
  lang?: 'en' | 'ar';
}

export function VolumeProfileSummary({
  profile,
  currentPriceZone,
  volumeBias,
  lang = 'ar',
}: VolumeProfileSummaryProps) {
  const biasColor = volumeBias === 'bullish' 
    ? '#00E676' 
    : volumeBias === 'bearish' 
    ? '#FF1744' 
    : '#FFC107';
  
  const biasLabel = volumeBias === 'bullish' 
    ? (lang === 'ar' ? 'شراء' : 'Buy')
    : volumeBias === 'bearish' 
    ? (lang === 'ar' ? 'بيع' : 'Sell')
    : (lang === 'ar' ? 'محايد' : 'Neutral');

  const zoneLabels: Record<string, { en: string; ar: string }> = {
    'at_poc': { en: 'At POC', ar: 'عند POC' },
    'above_vah': { en: 'Above VA', ar: 'فوق VA' },
    'below_val': { en: 'Below VA', ar: 'تحت VA' },
    'at_vah': { en: 'At VAH', ar: 'عند VAH' },
    'at_val': { en: 'At VAL', ar: 'عند VAL' },
    'in_value_area': { en: 'In VA', ar: 'داخل VA' },
  };

  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-[#7C4DFF]" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'ملف الحجم' : 'Volume Profile'}
        </span>
        <div 
          className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
          style={{ backgroundColor: `${biasColor}20`, color: biasColor }}
        >
          {biasLabel}
        </div>
      </div>

      {/* Key Levels */}
      <div className="grid grid-cols-3 gap-1 mb-2">
        <div className="bg-zinc-800/40 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500">POC</div>
          <div className="font-mono text-xs font-bold text-[#F5C518]">
            ${profile.poc.priceLevel.toFixed(0)}
          </div>
        </div>
        <div className="bg-zinc-800/40 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500">VAH</div>
          <div className="font-mono text-xs font-bold text-[#7C4DFF]">
            ${profile.valueAreaHigh.toFixed(0)}
          </div>
        </div>
        <div className="bg-zinc-800/40 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500">VAL</div>
          <div className="font-mono text-xs font-bold text-[#7C4DFF]">
            ${profile.valueAreaLow.toFixed(0)}
          </div>
        </div>
      </div>

      {/* Price Zone */}
      <div className="bg-zinc-800/40 rounded-lg p-2 mb-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-zinc-500">
            {lang === 'ar' ? 'موقع السعر' : 'Price Zone'}
          </span>
          <span className="text-[10px] font-mono text-white">
            {zoneLabels[currentPriceZone]?.[lang] || currentPriceZone}
          </span>
        </div>
      </div>

      {/* Volume Stats */}
      <div className="grid grid-cols-2 gap-1">
        <div className="bg-[#00E676]/10 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500">
            {lang === 'ar' ? 'حجم الشراء' : 'Buy Vol'}
          </div>
          <div className="font-mono text-[10px] font-bold text-[#00E676]">
            {formatVolume(profile.totalBuyVolume)}
          </div>
        </div>
        <div className="bg-[#FF1744]/10 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500">
            {lang === 'ar' ? 'حجم البيع' : 'Sell Vol'}
          </div>
          <div className="font-mono text-[10px] font-bold text-[#FF1744]">
            {formatVolume(profile.totalSellVolume)}
          </div>
        </div>
      </div>

      {/* Delta */}
      <div className="mt-2 pt-2 border-t border-zinc-800">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-zinc-500">Delta</span>
          <span 
            className="font-mono text-xs font-bold"
            style={{ color: biasColor }}
          >
            {profile.overallDelta >= 0 ? '+' : ''}{formatVolume(profile.overallDelta)} 
            ({profile.overallDeltaPercent >= 0 ? '+' : ''}{profile.overallDeltaPercent.toFixed(1)}%)
          </span>
        </div>
        
        {/* Delta bar */}
        <div className="mt-1 h-2 bg-zinc-800 rounded-full overflow-hidden flex">
          <div 
            className="h-full bg-[#00E676] transition-all"
            style={{ 
              width: `${(profile.totalBuyVolume / profile.totalVolume) * 100}%`,
            }}
          />
          <div 
            className="h-full bg-[#FF1744] transition-all"
            style={{ 
              width: `${(profile.totalSellVolume / profile.totalVolume) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Volume Node Tooltip
// ============================================================================

interface VolumeNodeTooltipProps {
  node: VolumeNode;
  isPOC?: boolean;
  lang?: 'en' | 'ar';
}

export function VolumeNodeTooltip({ node, isPOC = false, lang = 'ar' }: VolumeNodeTooltipProps) {
  const typeLabel = node.type === 'hvn' 
    ? (lang === 'ar' ? 'حجم عالي' : 'High Volume')
    : node.type === 'lvn' 
    ? (lang === 'ar' ? 'حجم منخفض' : 'Low Volume')
    : (lang === 'ar' ? 'عادي' : 'Normal');

  return (
    <div 
      className="bg-zinc-900/95 backdrop-blur-xl border rounded-lg p-3 shadow-2xl min-w-[160px]"
      style={{ borderColor: isPOC ? '#F5C518' : `${getNodeColor(node)}50` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-3 h-3 rounded"
          style={{ backgroundColor: getNodeColor(node) }}
        />
        <span className="font-bold text-sm" style={{ color: getNodeColor(node) }}>
          {isPOC ? 'POC' : typeLabel}
        </span>
        {isPOC && (
          <span className="text-[10px] bg-[#F5C518]/20 text-[#F5C518] px-1.5 py-0.5 rounded">
            ⭐
          </span>
        )}
      </div>
      
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'السعر' : 'Price'}</span>
          <span className="font-mono text-white">${node.priceLevel.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'الحجم' : 'Volume'}</span>
          <span className="font-mono text-zinc-300">{formatVolume(node.volume)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Delta</span>
          <span 
            className="font-mono"
            style={{ color: node.delta >= 0 ? '#00E676' : '#FF1744' }}
          >
            {node.delta >= 0 ? '+' : ''}{node.deltaPercent.toFixed(1)}%
          </span>
        </div>
      </div>
      
      {/* Mini delta bar */}
      <div className="mt-2 h-1.5 bg-zinc-800 rounded-full overflow-hidden flex">
        <div 
          className="h-full bg-[#00E676]"
          style={{ width: `${(node.buyVolume / node.volume) * 100}%` }}
        />
        <div 
          className="h-full bg-[#FF1744]"
          style={{ width: `${(node.sellVolume / node.volume) * 100}%` }}
        />
      </div>
    </div>
  );
}







