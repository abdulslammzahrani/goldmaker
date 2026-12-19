/**
 * Fibonacci Layer Component
 * مكون طبقة فيبوناتشي
 * 
 * - خطوط أفقية مع النسب
 * - تظليل المنطقة الذهبية (0.382-0.618)
 * - Extensions للأهداف
 */

import { useMemo } from 'react';
import { ReferenceArea, ReferenceLine } from 'recharts';
import { 
  FibonacciSetup, 
  FibonacciLevel,
  getFibLevelStyle,
  getGoldenZoneStyle,
  formatFibLevel 
} from '../../services/ml/FibonacciService';

// ============================================================================
// Fibonacci Levels Layer
// ============================================================================

interface FibonacciLayerProps {
  setup: FibonacciSetup | null;
  yAxisId?: string;
  showRetracements?: boolean;
  showExtensions?: boolean;
  showGoldenZone?: boolean;
  showLabels?: boolean;
  onLevelClick?: (level: FibonacciLevel) => void;
}

export function FibonacciLayer({
  setup,
  yAxisId = 'right',
  showRetracements = true,
  showExtensions = true,
  showGoldenZone = true,
  showLabels = true,
  onLevelClick,
}: FibonacciLayerProps) {
  if (!setup) return null;

  const retracementLevels = setup.levels.filter(l => l.type === 'retracement');
  const extensionLevels = setup.levels.filter(l => l.type === 'extension');
  const goldenZoneStyle = getGoldenZoneStyle(setup.type);

  return (
    <>
      {/* Golden Zone */}
      {showGoldenZone && (
        <ReferenceArea
          yAxisId={yAxisId}
          y1={setup.goldenZone.low}
          y2={setup.goldenZone.high}
          fill={goldenZoneStyle.fillColor}
          stroke={goldenZoneStyle.borderColor}
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.5}
          fillOpacity={goldenZoneStyle.opacity}
        />
      )}

      {/* Retracement Levels */}
      {showRetracements && retracementLevels.map((level) => {
        const style = getFibLevelStyle(level);
        return (
          <ReferenceLine
            key={`fib-ret-${level.ratio}`}
            yAxisId={yAxisId}
            y={level.price}
            stroke={style.color}
            strokeWidth={style.strokeWidth}
            strokeDasharray={style.dashArray}
            strokeOpacity={style.opacity}
            onClick={() => onLevelClick?.(level)}
            style={{ cursor: onLevelClick ? 'pointer' : 'default' }}
            label={showLabels ? {
              value: `${level.label} $${level.price.toFixed(0)}`,
              position: 'left',
              fill: style.color,
              fontSize: 9,
              fontFamily: 'monospace',
            } : undefined}
          />
        );
      })}

      {/* Extension Levels */}
      {showExtensions && extensionLevels.map((level) => {
        const style = getFibLevelStyle(level);
        return (
          <ReferenceLine
            key={`fib-ext-${level.ratio}`}
            yAxisId={yAxisId}
            y={level.price}
            stroke={style.color}
            strokeWidth={style.strokeWidth}
            strokeDasharray={style.dashArray}
            strokeOpacity={style.opacity}
            onClick={() => onLevelClick?.(level)}
            style={{ cursor: onLevelClick ? 'pointer' : 'default' }}
            label={showLabels ? {
              value: `${level.label} ↗`,
              position: 'right',
              fill: style.color,
              fontSize: 9,
              fontFamily: 'monospace',
            } : undefined}
          />
        );
      })}
    </>
  );
}

// ============================================================================
// Fibonacci Summary Panel
// ============================================================================

interface FibonacciSummaryProps {
  setup: FibonacciSetup | null;
  currentPrice: number;
  nearestLevel: { level: FibonacciLevel; distance: number; distancePercent: number } | null;
  potentialTargets: FibonacciLevel[];
  lang?: 'en' | 'ar';
  onLevelClick?: (level: FibonacciLevel) => void;
}

export function FibonacciSummary({
  setup,
  currentPrice,
  nearestLevel,
  potentialTargets,
  lang = 'ar',
  onLevelClick,
}: FibonacciSummaryProps) {
  if (!setup) {
    return (
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
          <span className="text-xs font-medium text-zinc-300">
            {lang === 'ar' ? 'فيبوناتشي' : 'Fibonacci'}
          </span>
        </div>
        <div className="text-[10px] text-zinc-500 text-center py-2">
          {lang === 'ar' ? 'لا يوجد نمط نشط' : 'No active setup'}
        </div>
      </div>
    );
  }

  const typeLabel = setup.type === 'bullish' 
    ? (lang === 'ar' ? 'صاعد' : 'Bullish')
    : (lang === 'ar' ? 'هابط' : 'Bearish');
  
  const typeColor = setup.type === 'bullish' ? '#00E676' : '#FF1744';

  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'فيبوناتشي' : 'Fibonacci'}
        </span>
        <div 
          className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
          style={{ backgroundColor: `${typeColor}20`, color: typeColor }}
        >
          {typeLabel}
        </div>
      </div>

      {/* Golden Zone Status */}
      {setup.priceInGoldenZone && (
        <div className="bg-[#F5C518]/15 border border-[#F5C518]/30 rounded-lg p-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm">🎯</span>
            <div>
              <div className="text-[10px] font-bold text-[#F5C518]">
                {lang === 'ar' ? 'في المنطقة الذهبية!' : 'In Golden Zone!'}
              </div>
              <div className="text-[9px] text-zinc-400">
                {lang === 'ar' ? 'منطقة انعكاس محتملة' : 'Potential reversal zone'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current Level */}
      {nearestLevel && (
        <div className="bg-zinc-800/40 rounded-lg p-2 mb-2">
          <div className="text-[10px] text-zinc-500 mb-1">
            {lang === 'ar' ? 'المستوى الأقرب' : 'Nearest Level'}
          </div>
          <button
            onClick={() => onLevelClick?.(nearestLevel.level)}
            className="w-full text-left hover:bg-zinc-700/30 rounded transition-colors p-1 -m-1"
          >
            <div className="flex items-center justify-between">
              <span 
                className="font-mono text-xs font-bold"
                style={{ color: nearestLevel.level.color }}
              >
                {nearestLevel.level.label}
              </span>
              <span className="font-mono text-xs text-white">
                ${nearestLevel.level.price.toFixed(2)}
              </span>
            </div>
            <div className="text-[9px] text-zinc-500 mt-0.5">
              {lang === 'ar' ? 'على بعد' : 'Distance'}: {nearestLevel.distancePercent.toFixed(2)}%
            </div>
          </button>
        </div>
      )}

      {/* Targets */}
      {potentialTargets.length > 0 && (
        <div>
          <div className="text-[10px] text-zinc-500 mb-1.5">
            {lang === 'ar' ? 'الأهداف' : 'Targets'}
          </div>
          <div className="space-y-1">
            {potentialTargets.slice(0, 3).map((target, idx) => (
              <button
                key={`target-${target.ratio}`}
                onClick={() => onLevelClick?.(target)}
                className="w-full text-left bg-zinc-800/30 hover:bg-zinc-700/40 rounded px-2 py-1 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-zinc-500">T{idx + 1}</span>
                    <span 
                      className="font-mono text-[10px] font-medium"
                      style={{ color: target.color }}
                    >
                      {target.label}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-white">
                    ${target.price.toFixed(0)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Key Levels Quick View */}
      <div className="grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-zinc-800">
        {[0.382, 0.5, 0.618].map(ratio => {
          const level = setup.levels.find(l => l.ratio === ratio);
          if (!level) return null;
          return (
            <button
              key={ratio}
              onClick={() => level && onLevelClick?.(level)}
              className="text-center bg-zinc-800/30 rounded py-1 hover:bg-zinc-700/40 transition-colors"
            >
              <div className="text-[9px] text-zinc-500">{level.label}</div>
              <div 
                className="font-mono text-[10px] font-bold"
                style={{ color: level.color }}
              >
                ${level.price.toFixed(0)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// Fibonacci Tooltip
// ============================================================================

interface FibTooltipProps {
  level: FibonacciLevel;
  setup: FibonacciSetup;
  lang?: 'en' | 'ar';
}

export function FibTooltip({ level, setup, lang = 'ar' }: FibTooltipProps) {
  const typeLabel = level.type === 'retracement' 
    ? (lang === 'ar' ? 'تصحيح' : 'Retracement')
    : (lang === 'ar' ? 'امتداد' : 'Extension');
  
  const isGolden = level.ratio === 0.382 || level.ratio === 0.5 || level.ratio === 0.618;

  return (
    <div 
      className="bg-zinc-900/95 backdrop-blur-xl border rounded-lg p-3 shadow-2xl min-w-[160px]"
      style={{ borderColor: `${level.color}50` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: level.color }}
        />
        <span className="font-bold text-sm" style={{ color: level.color }}>
          Fib {level.label}
        </span>
        {isGolden && (
          <span className="text-[10px] bg-[#F5C518]/20 text-[#F5C518] px-1.5 py-0.5 rounded">
            {lang === 'ar' ? 'ذهبي' : 'Golden'}
          </span>
        )}
      </div>
      
      <div className="space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'السعر' : 'Price'}</span>
          <span className="font-mono text-white">${level.price.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'النوع' : 'Type'}</span>
          <span className="font-mono text-zinc-300">{typeLabel}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">{lang === 'ar' ? 'النمط' : 'Setup'}</span>
          <span 
            className="font-mono"
            style={{ color: setup.type === 'bullish' ? '#00E676' : '#FF1744' }}
          >
            {setup.type === 'bullish' 
              ? (lang === 'ar' ? 'صاعد' : 'Bullish')
              : (lang === 'ar' ? 'هابط' : 'Bearish')}
          </span>
        </div>
      </div>
      
      {level.isKey && (
        <div className="mt-2 pt-2 border-t border-zinc-800">
          <div className="text-[10px] text-[#F5C518]">
            ⭐ {lang === 'ar' ? 'مستوى رئيسي - راقب رد الفعل' : 'Key level - watch for reaction'}
          </div>
        </div>
      )}
    </div>
  );
}







