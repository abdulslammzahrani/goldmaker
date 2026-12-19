/**
 * Smart Money Concepts Layer Component
 * مكون طبقة مفاهيم الأموال الذكية
 * 
 * - Order Blocks كمربعات ملونة
 * - FVG كمناطق شفافة
 * - BOS/CHoCH كخطوط متقطعة
 * - Liquidity zones كمناطق مميزة
 */

import { useMemo } from 'react';
import { ReferenceArea, ReferenceLine } from 'recharts';
import { 
  OrderBlock, 
  FairValueGap, 
  StructureBreak, 
  LiquidityPool,
  getOrderBlockLabel,
  getFVGLabel,
  getStructureBreakLabel,
  getLiquidityPoolLabel 
} from '../../services/ml/SmartMoneyService';

// ============================================================================
// Order Blocks Layer
// ============================================================================

interface OrderBlocksLayerProps {
  orderBlocks: OrderBlock[];
  yAxisId?: string;
  showMitigated?: boolean;
  onBlockClick?: (block: OrderBlock) => void;
  maxBlocks?: number;
}

export function OrderBlocksLayer({
  orderBlocks,
  yAxisId = 'right',
  showMitigated = false,
  onBlockClick,
  maxBlocks = 5,
}: OrderBlocksLayerProps) {
  const visibleBlocks = useMemo(() => {
    return orderBlocks
      .filter(ob => showMitigated || !ob.isMitigated)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, maxBlocks);
  }, [orderBlocks, showMitigated, maxBlocks]);

  return (
    <>
      {visibleBlocks.map((block) => (
        <ReferenceArea
          key={block.id}
          yAxisId={yAxisId}
          y1={block.low}
          y2={block.high}
          fill={block.color}
          stroke={block.color}
          strokeWidth={1}
          strokeOpacity={0.8}
          fillOpacity={block.opacity}
          onClick={() => onBlockClick?.(block)}
          style={{ cursor: onBlockClick ? 'pointer' : 'default' }}
        />
      ))}
    </>
  );
}

// ============================================================================
// Fair Value Gaps Layer
// ============================================================================

interface FVGLayerProps {
  fvgs: FairValueGap[];
  yAxisId?: string;
  showFilled?: boolean;
  onFVGClick?: (fvg: FairValueGap) => void;
  maxFVGs?: number;
}

export function FVGLayer({
  fvgs,
  yAxisId = 'right',
  showFilled = false,
  onFVGClick,
  maxFVGs = 5,
}: FVGLayerProps) {
  const visibleFVGs = useMemo(() => {
    return fvgs
      .filter(fvg => showFilled || !fvg.isFilled)
      .slice(-maxFVGs);
  }, [fvgs, showFilled, maxFVGs]);

  return (
    <>
      {visibleFVGs.map((fvg) => (
        <ReferenceArea
          key={fvg.id}
          yAxisId={yAxisId}
          y1={fvg.low}
          y2={fvg.high}
          fill={fvg.color}
          stroke={fvg.color}
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.6}
          fillOpacity={fvg.opacity}
          onClick={() => onFVGClick?.(fvg)}
          style={{ cursor: onFVGClick ? 'pointer' : 'default' }}
        />
      ))}
    </>
  );
}

// ============================================================================
// Structure Breaks Layer
// ============================================================================

interface StructureBreaksLayerProps {
  breaks: StructureBreak[];
  yAxisId?: string;
  showBOS?: boolean;
  showCHoCH?: boolean;
  maxBreaks?: number;
}

export function StructureBreaksLayer({
  breaks,
  yAxisId = 'right',
  showBOS = true,
  showCHoCH = true,
  maxBreaks = 5,
}: StructureBreaksLayerProps) {
  const visibleBreaks = useMemo(() => {
    return breaks
      .filter(b => (showBOS && b.type === 'bos') || (showCHoCH && b.type === 'choch'))
      .slice(-maxBreaks);
  }, [breaks, showBOS, showCHoCH, maxBreaks]);

  return (
    <>
      {visibleBreaks.map((brk) => (
        <ReferenceLine
          key={brk.id}
          yAxisId={yAxisId}
          y={brk.brokenLevel}
          stroke={brk.color}
          strokeWidth={brk.type === 'choch' ? 2 : 1}
          strokeDasharray={brk.type === 'choch' ? '8 4' : '4 4'}
          label={{
            value: getStructureBreakLabel(brk, 'ar'),
            position: 'right',
            fill: brk.color,
            fontSize: 10,
          }}
        />
      ))}
    </>
  );
}

// ============================================================================
// Liquidity Pools Layer
// ============================================================================

interface LiquidityPoolsLayerProps {
  pools: LiquidityPool[];
  yAxisId?: string;
  showSwept?: boolean;
  onPoolClick?: (pool: LiquidityPool) => void;
  maxPools?: number;
}

export function LiquidityPoolsLayer({
  pools,
  yAxisId = 'right',
  showSwept = false,
  onPoolClick,
  maxPools = 4,
}: LiquidityPoolsLayerProps) {
  const visiblePools = useMemo(() => {
    return pools
      .filter(p => showSwept || !p.isSwept)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, maxPools);
  }, [pools, showSwept, maxPools]);

  return (
    <>
      {visiblePools.map((pool) => (
        <ReferenceLine
          key={pool.id}
          yAxisId={yAxisId}
          y={pool.priceLevel}
          stroke={pool.color}
          strokeWidth={2}
          strokeDasharray="2 2"
          strokeOpacity={pool.opacity}
          onClick={() => onPoolClick?.(pool)}
          style={{ cursor: onPoolClick ? 'pointer' : 'default' }}
        />
      ))}
    </>
  );
}

// ============================================================================
// Combined SMC Layer
// ============================================================================

interface SMCLayerProps {
  orderBlocks?: OrderBlock[];
  fvgs?: FairValueGap[];
  breaks?: StructureBreak[];
  pools?: LiquidityPool[];
  yAxisId?: string;
  showOrderBlocks?: boolean;
  showFVGs?: boolean;
  showBreaks?: boolean;
  showLiquidity?: boolean;
}

export function SMCLayer({
  orderBlocks = [],
  fvgs = [],
  breaks = [],
  pools = [],
  yAxisId = 'right',
  showOrderBlocks = true,
  showFVGs = true,
  showBreaks = true,
  showLiquidity = true,
}: SMCLayerProps) {
  return (
    <>
      {showOrderBlocks && (
        <OrderBlocksLayer orderBlocks={orderBlocks} yAxisId={yAxisId} />
      )}
      {showFVGs && (
        <FVGLayer fvgs={fvgs} yAxisId={yAxisId} />
      )}
      {showBreaks && (
        <StructureBreaksLayer breaks={breaks} yAxisId={yAxisId} />
      )}
      {showLiquidity && (
        <LiquidityPoolsLayer pools={pools} yAxisId={yAxisId} />
      )}
    </>
  );
}

// ============================================================================
// SMC Summary Panel
// ============================================================================

interface SMCSummaryProps {
  orderBlocks: OrderBlock[];
  fvgs: FairValueGap[];
  breaks: StructureBreak[];
  currentTrend: 'bullish' | 'bearish' | 'ranging';
  lang?: 'en' | 'ar';
}

export function SMCSummary({ 
  orderBlocks, 
  fvgs, 
  breaks, 
  currentTrend,
  lang = 'ar' 
}: SMCSummaryProps) {
  const activeOBs = orderBlocks.filter(ob => !ob.isMitigated);
  const unfilledFVGs = fvgs.filter(fvg => !fvg.isFilled);
  const lastBOS = breaks.filter(b => b.type === 'bos').slice(-1)[0];
  const lastCHoCH = breaks.filter(b => b.type === 'choch').slice(-1)[0];
  
  const trendLabel = currentTrend === 'bullish' 
    ? (lang === 'ar' ? 'صاعد' : 'Bullish')
    : currentTrend === 'bearish' 
    ? (lang === 'ar' ? 'هابط' : 'Bearish')
    : (lang === 'ar' ? 'عرضي' : 'Ranging');
  
  const trendColor = currentTrend === 'bullish' 
    ? '#00E676' 
    : currentTrend === 'bearish' 
    ? '#FF1744' 
    : '#FFC107';

  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'Smart Money' : 'Smart Money'}
        </span>
        <div 
          className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
          style={{ backgroundColor: `${trendColor}20`, color: trendColor }}
        >
          {trendLabel}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        {/* Order Blocks */}
        <div className="bg-zinc-800/40 rounded-lg p-2">
          <div className="text-zinc-500 mb-1">Order Blocks</div>
          <div className="flex items-center gap-1">
            <span className="font-mono text-white">{activeOBs.length}</span>
            <span className="text-zinc-600">{lang === 'ar' ? 'نشط' : 'active'}</span>
          </div>
          {activeOBs[0] && (
            <div className="mt-1 text-[9px]" style={{ color: activeOBs[0].color }}>
              {getOrderBlockLabel(activeOBs[0], lang)}
            </div>
          )}
        </div>
        
        {/* FVGs */}
        <div className="bg-zinc-800/40 rounded-lg p-2">
          <div className="text-zinc-500 mb-1">FVG</div>
          <div className="flex items-center gap-1">
            <span className="font-mono text-white">{unfilledFVGs.length}</span>
            <span className="text-zinc-600">{lang === 'ar' ? 'مفتوحة' : 'open'}</span>
          </div>
          {unfilledFVGs[0] && (
            <div className="mt-1 text-[9px]" style={{ color: unfilledFVGs[0].color }}>
              {getFVGLabel(unfilledFVGs[0], lang)}
            </div>
          )}
        </div>
        
        {/* Last Structure Break */}
        <div className="bg-zinc-800/40 rounded-lg p-2 col-span-2">
          <div className="text-zinc-500 mb-1">
            {lang === 'ar' ? 'آخر كسر هيكلي' : 'Last Break'}
          </div>
          {lastCHoCH ? (
            <div className="flex items-center gap-2">
              <span 
                className="font-mono text-xs font-bold"
                style={{ color: lastCHoCH.color }}
              >
                CHoCH {lastCHoCH.direction === 'bullish' ? '↑' : '↓'}
              </span>
              <span className="text-zinc-500">
                @ ${lastCHoCH.brokenLevel.toFixed(0)}
              </span>
            </div>
          ) : lastBOS ? (
            <div className="flex items-center gap-2">
              <span 
                className="font-mono text-xs font-bold"
                style={{ color: lastBOS.color }}
              >
                BOS {lastBOS.direction === 'bullish' ? '↑' : '↓'}
              </span>
              <span className="text-zinc-500">
                @ ${lastBOS.brokenLevel.toFixed(0)}
              </span>
            </div>
          ) : (
            <span className="text-zinc-600">
              {lang === 'ar' ? 'لا يوجد' : 'None'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Order Block Tooltip
// ============================================================================

interface OBTooltipProps {
  block: OrderBlock;
  lang?: 'en' | 'ar';
}

export function OBTooltip({ block, lang = 'ar' }: OBTooltipProps) {
  const typeLabel = block.type === 'bullish' 
    ? (lang === 'ar' ? 'صاعد' : 'Bullish')
    : (lang === 'ar' ? 'هابط' : 'Bearish');
  
  const statusLabel = block.isMitigated
    ? (lang === 'ar' ? 'مستخدم' : 'Mitigated')
    : (lang === 'ar' ? 'نشط' : 'Active');

  return (
    <div 
      className="bg-zinc-900/95 backdrop-blur-xl border rounded-lg p-3 shadow-2xl min-w-[160px]"
      style={{ borderColor: `${block.color}50` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-3 h-3 rounded"
          style={{ backgroundColor: block.color }}
        />
        <span className="font-bold text-sm" style={{ color: block.color }}>
          Order Block {typeLabel}
        </span>
      </div>
      
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'النطاق' : 'Range'}</span>
          <span className="font-mono text-white">
            ${block.low.toFixed(2)} - ${block.high.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'القوة' : 'Strength'}</span>
          <span className="font-mono" style={{ color: block.color }}>
            {block.strength}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'الحالة' : 'Status'}</span>
          <span 
            className="font-mono"
            style={{ color: block.isMitigated ? '#FFC107' : '#00E676' }}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FVG Tooltip
// ============================================================================

interface FVGTooltipProps {
  fvg: FairValueGap;
  lang?: 'en' | 'ar';
}

export function FVGTooltip({ fvg, lang = 'ar' }: FVGTooltipProps) {
  const typeLabel = fvg.type === 'bullish' 
    ? (lang === 'ar' ? 'صاعدة' : 'Bullish')
    : (lang === 'ar' ? 'هابطة' : 'Bearish');

  return (
    <div 
      className="bg-zinc-900/95 backdrop-blur-xl border rounded-lg p-3 shadow-2xl min-w-[160px]"
      style={{ borderColor: `${fvg.color}50` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-3 h-3 rounded"
          style={{ backgroundColor: fvg.color }}
        />
        <span className="font-bold text-sm" style={{ color: fvg.color }}>
          FVG {typeLabel}
        </span>
      </div>
      
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'الفجوة' : 'Gap'}</span>
          <span className="font-mono text-white">
            ${fvg.low.toFixed(2)} - ${fvg.high.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'الحجم' : 'Size'}</span>
          <span className="font-mono text-zinc-300">
            ${fvg.size.toFixed(2)} ({fvg.sizePercent.toFixed(2)}%)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'الملء' : 'Fill'}</span>
          <span 
            className="font-mono"
            style={{ color: fvg.isFilled ? '#00E676' : '#FFC107' }}
          >
            {fvg.fillPercent.toFixed(0)}%
          </span>
        </div>
      </div>
      
      {/* Fill progress bar */}
      <div className="mt-2 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all"
          style={{ 
            width: `${fvg.fillPercent}%`,
            backgroundColor: fvg.isFilled ? '#00E676' : fvg.color,
          }}
        />
      </div>
    </div>
  );
}







