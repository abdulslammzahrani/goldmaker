/**
 * Smart Zones Layer Component
 * مكون طبقة المناطق الذكية (الدعم والمقاومة)
 * 
 * - عرض مناطق S/R كـ rectangles مظللة
 * - تدرج ألوان حسب القوة
 * - عرض عدد اللمسات
 * - تفعيل/إلغاء بنقرة
 */

import { useMemo } from 'react';
import { ReferenceArea, ReferenceLine } from 'recharts';
import { SRZone, getZoneRenderColor, getZoneBorderColor } from '../../services/ml/SmartSRService';

interface SmartZonesLayerProps {
  zones: SRZone[];
  yAxisId?: string;
  currentPrice?: number;
  onZoneClick?: (zone: SRZone) => void;
  showLabels?: boolean;
  maxZones?: number;
}

/**
 * Render Support/Resistance zones as reference areas on the chart
 */
export function SmartZonesLayer({
  zones,
  yAxisId = 'right',
  currentPrice,
  onZoneClick,
  showLabels = true,
  maxZones = 6,
}: SmartZonesLayerProps) {
  // Filter and limit zones
  const visibleZones = useMemo(() => {
    return zones
      .filter(zone => zone.isActive)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, maxZones);
  }, [zones, maxZones]);

  return (
    <>
      {visibleZones.map((zone) => (
        <ReferenceArea
          key={zone.id}
          yAxisId={yAxisId}
          y1={zone.priceLow}
          y2={zone.priceHigh}
          fill={getZoneRenderColor(zone)}
          stroke={getZoneBorderColor(zone)}
          strokeWidth={1}
          strokeOpacity={0.6}
          fillOpacity={zone.opacity}
          onClick={() => onZoneClick?.(zone)}
          style={{ cursor: onZoneClick ? 'pointer' : 'default' }}
        />
      ))}
      
      {/* Zone center lines */}
      {visibleZones.map((zone) => (
        <ReferenceLine
          key={`${zone.id}-line`}
          yAxisId={yAxisId}
          y={zone.priceLevel}
          stroke={getZoneBorderColor(zone)}
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.5}
        />
      ))}
    </>
  );
}

/**
 * Zone Label Component for CustomizedLabel
 */
export interface ZoneLabelProps {
  zone: SRZone;
  viewBox?: { x: number; y: number; width: number; height: number };
  lang?: 'en' | 'ar';
}

export function ZoneLabel({ zone, viewBox, lang = 'ar' }: ZoneLabelProps) {
  if (!viewBox) return null;
  
  const { x, y, width } = viewBox;
  const labelX = x + width - 10;
  const labelY = y;
  
  const typeLabel = zone.type === 'support' 
    ? (lang === 'ar' ? 'دعم' : 'S')
    : (lang === 'ar' ? 'مقاومة' : 'R');
  
  return (
    <g>
      <rect
        x={labelX - 50}
        y={labelY - 8}
        width={50}
        height={16}
        fill="rgba(0, 0, 0, 0.7)"
        rx={4}
      />
      <text
        x={labelX - 25}
        y={labelY + 4}
        fill={getZoneBorderColor(zone)}
        fontSize={10}
        fontFamily="monospace"
        textAnchor="middle"
      >
        {typeLabel} ({zone.touches})
      </text>
    </g>
  );
}

/**
 * Zone Tooltip Content
 */
export interface ZoneTooltipProps {
  zone: SRZone;
  lang?: 'en' | 'ar';
}

export function ZoneTooltip({ zone, lang = 'ar' }: ZoneTooltipProps) {
  const typeLabel = zone.type === 'support' 
    ? (lang === 'ar' ? 'دعم' : 'Support')
    : (lang === 'ar' ? 'مقاومة' : 'Resistance');
  
  const strengthLabel = zone.strength >= 80 
    ? (lang === 'ar' ? 'قوي جداً' : 'Very Strong')
    : zone.strength >= 60 
    ? (lang === 'ar' ? 'قوي' : 'Strong')
    : zone.strength >= 40 
    ? (lang === 'ar' ? 'متوسط' : 'Moderate')
    : (lang === 'ar' ? 'ضعيف' : 'Weak');

  return (
    <div 
      className="bg-zinc-900/95 backdrop-blur-xl border rounded-lg p-3 shadow-2xl min-w-[180px]"
      style={{ borderColor: `${getZoneBorderColor(zone)}50` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div 
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: getZoneBorderColor(zone) }}
        />
        <span className="font-bold text-sm" style={{ color: getZoneBorderColor(zone) }}>
          {typeLabel}
        </span>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-zinc-500">{lang === 'ar' ? 'المستوى' : 'Level'}</span>
          <span className="font-mono text-white">${zone.priceLevel.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-zinc-500">{lang === 'ar' ? 'النطاق' : 'Range'}</span>
          <span className="font-mono text-zinc-300">
            ${zone.priceLow.toFixed(2)} - ${zone.priceHigh.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-zinc-500">{lang === 'ar' ? 'اللمسات' : 'Touches'}</span>
          <span className="font-mono text-white">{zone.touches}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-zinc-500">{lang === 'ar' ? 'القوة' : 'Strength'}</span>
          <span className="font-mono" style={{ color: getZoneBorderColor(zone) }}>
            {zone.strength}% ({strengthLabel})
          </span>
        </div>
      </div>
      
      {/* Strength bar */}
      <div className="mt-2 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all"
          style={{ 
            width: `${zone.strength}%`,
            backgroundColor: getZoneBorderColor(zone),
          }}
        />
      </div>
    </div>
  );
}

/**
 * Zones Summary Panel
 */
export interface ZonesSummaryProps {
  zones: SRZone[];
  currentPrice: number;
  lang?: 'en' | 'ar';
  onZoneClick?: (zone: SRZone) => void;
}

export function ZonesSummary({ zones, currentPrice, lang = 'ar', onZoneClick }: ZonesSummaryProps) {
  const activeZones = zones.filter(z => z.isActive);
  const supports = activeZones.filter(z => z.type === 'support').slice(0, 3);
  const resistances = activeZones.filter(z => z.type === 'resistance').slice(0, 3);
  
  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-3 border border-zinc-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-[#7C4DFF]" />
        <span className="text-xs font-medium text-zinc-300">
          {lang === 'ar' ? 'مناطق الدعم والمقاومة' : 'S/R Zones'}
        </span>
        <span className="text-[10px] text-zinc-500 ml-auto">
          {activeZones.length} {lang === 'ar' ? 'نشطة' : 'active'}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {/* Supports */}
        <div>
          <div className="text-[10px] text-[#00E676] mb-1.5 font-medium">
            {lang === 'ar' ? 'الدعم' : 'Support'}
          </div>
          <div className="space-y-1">
            {supports.map(zone => (
              <button
                key={zone.id}
                onClick={() => onZoneClick?.(zone)}
                className="w-full text-left bg-[#00E676]/10 hover:bg-[#00E676]/20 rounded px-2 py-1 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#00E676]">
                    ${zone.priceLevel.toFixed(0)}
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {zone.strength}%
                  </span>
                </div>
              </button>
            ))}
            {supports.length === 0 && (
              <div className="text-[10px] text-zinc-600 px-2">
                {lang === 'ar' ? 'لا يوجد' : 'None'}
              </div>
            )}
          </div>
        </div>
        
        {/* Resistances */}
        <div>
          <div className="text-[10px] text-[#FF1744] mb-1.5 font-medium">
            {lang === 'ar' ? 'المقاومة' : 'Resistance'}
          </div>
          <div className="space-y-1">
            {resistances.map(zone => (
              <button
                key={zone.id}
                onClick={() => onZoneClick?.(zone)}
                className="w-full text-left bg-[#FF1744]/10 hover:bg-[#FF1744]/20 rounded px-2 py-1 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#FF1744]">
                    ${zone.priceLevel.toFixed(0)}
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {zone.strength}%
                  </span>
                </div>
              </button>
            ))}
            {resistances.length === 0 && (
              <div className="text-[10px] text-zinc-600 px-2">
                {lang === 'ar' ? 'لا يوجد' : 'None'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}







