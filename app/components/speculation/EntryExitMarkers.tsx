/**
 * Entry/Exit Markers Component
 * مكون علامات الدخول والخروج
 * 
 * - علامات Entry باللون الأخضر
 * - TP1, TP2, TP3 بتدرجات
 * - Stop Loss باللون الأحمر
 * - Risk:Reward ratio
 */

import { useMemo } from 'react';
import { ReferenceLine, ReferenceArea } from 'recharts';
import { motion } from 'motion/react';
import { Target, Shield, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

// ============================================================================
// Types
// ============================================================================

export interface TradeSetup {
  id: string;
  type: 'long' | 'short';
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2?: number;
  takeProfit3?: number;
  riskRewardRatio: number;
  confidence: number;
  isActive: boolean;
  reasoning?: string;
  reasoningAr?: string;
}

export interface EntryExitMarkersProps {
  setup: TradeSetup | null;
  currentPrice: number;
  yAxisId?: string;
  showRiskZone?: boolean;
  showProfitZone?: boolean;
  showLabels?: boolean;
}

// ============================================================================
// Entry/Exit Markers Layer
// ============================================================================

export function EntryExitMarkersLayer({
  setup,
  currentPrice,
  yAxisId = 'right',
  showRiskZone = true,
  showProfitZone = true,
  showLabels = true,
}: EntryExitMarkersProps) {
  if (!setup || !setup.isActive) return null;

  const isLong = setup.type === 'long';
  
  // Calculate zones
  const riskZone = isLong 
    ? { high: setup.entryPrice, low: setup.stopLoss }
    : { high: setup.stopLoss, low: setup.entryPrice };
  
  const tp1Zone = isLong
    ? { high: setup.takeProfit1, low: setup.entryPrice }
    : { high: setup.entryPrice, low: setup.takeProfit1 };

  return (
    <>
      {/* Risk Zone (Entry to Stop Loss) */}
      {showRiskZone && (
        <ReferenceArea
          yAxisId={yAxisId}
          y1={riskZone.low}
          y2={riskZone.high}
          fill="#FF1744"
          fillOpacity={0.1}
          stroke="#FF1744"
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.3}
        />
      )}

      {/* Profit Zone (Entry to TP1) */}
      {showProfitZone && (
        <ReferenceArea
          yAxisId={yAxisId}
          y1={tp1Zone.low}
          y2={tp1Zone.high}
          fill="#00E676"
          fillOpacity={0.1}
          stroke="#00E676"
          strokeWidth={1}
          strokeDasharray="4 4"
          strokeOpacity={0.3}
        />
      )}

      {/* Entry Line */}
      <ReferenceLine
        yAxisId={yAxisId}
        y={setup.entryPrice}
        stroke="#F5C518"
        strokeWidth={2}
        strokeDasharray="0"
        label={showLabels ? {
          value: `ENTRY $${setup.entryPrice.toFixed(2)}`,
          position: 'right',
          fill: '#F5C518',
          fontSize: 10,
          fontFamily: 'monospace',
          fontWeight: 'bold',
        } : undefined}
      />

      {/* Stop Loss Line */}
      <ReferenceLine
        yAxisId={yAxisId}
        y={setup.stopLoss}
        stroke="#FF1744"
        strokeWidth={2}
        strokeDasharray="8 4"
        label={showLabels ? {
          value: `SL $${setup.stopLoss.toFixed(2)}`,
          position: 'right',
          fill: '#FF1744',
          fontSize: 10,
          fontFamily: 'monospace',
          fontWeight: 'bold',
        } : undefined}
      />

      {/* Take Profit 1 */}
      <ReferenceLine
        yAxisId={yAxisId}
        y={setup.takeProfit1}
        stroke="#00E676"
        strokeWidth={2}
        strokeDasharray="4 4"
        label={showLabels ? {
          value: `TP1 $${setup.takeProfit1.toFixed(2)}`,
          position: 'right',
          fill: '#00E676',
          fontSize: 10,
          fontFamily: 'monospace',
        } : undefined}
      />

      {/* Take Profit 2 */}
      {setup.takeProfit2 && (
        <ReferenceLine
          yAxisId={yAxisId}
          y={setup.takeProfit2}
          stroke="#00BCD4"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          label={showLabels ? {
            value: `TP2 $${setup.takeProfit2.toFixed(2)}`,
            position: 'right',
            fill: '#00BCD4',
            fontSize: 9,
            fontFamily: 'monospace',
          } : undefined}
        />
      )}

      {/* Take Profit 3 */}
      {setup.takeProfit3 && (
        <ReferenceLine
          yAxisId={yAxisId}
          y={setup.takeProfit3}
          stroke="#7C4DFF"
          strokeWidth={1}
          strokeDasharray="4 4"
          label={showLabels ? {
            value: `TP3 $${setup.takeProfit3.toFixed(2)}`,
            position: 'right',
            fill: '#7C4DFF',
            fontSize: 9,
            fontFamily: 'monospace',
          } : undefined}
        />
      )}

      {/* Current Price Marker */}
      <ReferenceLine
        yAxisId={yAxisId}
        y={currentPrice}
        stroke="#FFFFFF"
        strokeWidth={1}
        strokeDasharray="2 2"
        strokeOpacity={0.5}
      />
    </>
  );
}

// ============================================================================
// Trade Setup Panel
// ============================================================================

interface TradeSetupPanelProps {
  setup: TradeSetup | null;
  currentPrice: number;
  lang?: 'en' | 'ar';
  onActivate?: () => void;
  onDeactivate?: () => void;
}

export function TradeSetupPanel({
  setup,
  currentPrice,
  lang = 'ar',
  onActivate,
  onDeactivate,
}: TradeSetupPanelProps) {
  const { pnl, pnlPercent, isInProfit } = useMemo(() => {
    if (!setup) return { pnl: 0, pnlPercent: 0, isInProfit: false };
    
    const isLong = setup.type === 'long';
    const pnl = isLong 
      ? currentPrice - setup.entryPrice 
      : setup.entryPrice - currentPrice;
    const pnlPercent = (pnl / setup.entryPrice) * 100;
    
    return { pnl, pnlPercent, isInProfit: pnl > 0 };
  }, [setup, currentPrice]);

  const riskAmount = useMemo(() => {
    if (!setup) return 0;
    return Math.abs(setup.entryPrice - setup.stopLoss);
  }, [setup]);

  const rewardAmount = useMemo(() => {
    if (!setup) return 0;
    return Math.abs(setup.takeProfit1 - setup.entryPrice);
  }, [setup]);

  if (!setup) {
    return (
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-4 border border-zinc-800/50">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-4 h-4 text-zinc-500" />
          <span className="text-xs font-medium text-zinc-300">
            {lang === 'ar' ? 'إعداد الصفقة' : 'Trade Setup'}
          </span>
        </div>
        <div className="text-center py-4">
          <div className="text-zinc-600 text-sm">
            {lang === 'ar' ? 'لا يوجد إعداد نشط' : 'No active setup'}
          </div>
        </div>
      </div>
    );
  }

  const typeLabel = setup.type === 'long' 
    ? (lang === 'ar' ? 'شراء' : 'LONG')
    : (lang === 'ar' ? 'بيع' : 'SHORT');
  
  const typeColor = setup.type === 'long' ? '#00E676' : '#FF1744';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/80 backdrop-blur-xl rounded-xl p-4 border border-zinc-800/50"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4" style={{ color: typeColor }} />
          <span className="text-xs font-medium text-zinc-300">
            {lang === 'ar' ? 'إعداد الصفقة' : 'Trade Setup'}
          </span>
        </div>
        <div 
          className="text-xs font-mono font-bold px-2 py-1 rounded"
          style={{ backgroundColor: `${typeColor}20`, color: typeColor }}
        >
          {typeLabel}
        </div>
      </div>

      {/* Entry & Current Price */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-[#F5C518]/10 rounded-lg p-2">
          <div className="text-[10px] text-zinc-500 mb-1">
            {lang === 'ar' ? 'الدخول' : 'Entry'}
          </div>
          <div className="font-mono text-sm font-bold text-[#F5C518]">
            ${setup.entryPrice.toFixed(2)}
          </div>
        </div>
        <div className="bg-zinc-800/40 rounded-lg p-2">
          <div className="text-[10px] text-zinc-500 mb-1">
            {lang === 'ar' ? 'الحالي' : 'Current'}
          </div>
          <div className="font-mono text-sm font-bold text-white">
            ${currentPrice.toFixed(2)}
          </div>
        </div>
      </div>

      {/* P&L */}
      {setup.isActive && (
        <div 
          className="rounded-lg p-3 mb-3"
          style={{ 
            backgroundColor: isInProfit ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 23, 68, 0.1)',
            borderColor: isInProfit ? '#00E67650' : '#FF174450',
            borderWidth: 1,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isInProfit ? (
                <TrendingUp className="w-4 h-4 text-[#00E676]" />
              ) : (
                <TrendingDown className="w-4 h-4 text-[#FF1744]" />
              )}
              <span className="text-xs text-zinc-400">P&L</span>
            </div>
            <div className="text-right">
              <div 
                className="font-mono text-lg font-bold"
                style={{ color: isInProfit ? '#00E676' : '#FF1744' }}
              >
                {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
              </div>
              <div 
                className="font-mono text-[10px]"
                style={{ color: isInProfit ? '#00E676' : '#FF1744' }}
              >
                ({pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Targets Grid */}
      <div className="grid grid-cols-4 gap-1 mb-3">
        <div className="bg-[#FF1744]/10 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500 mb-0.5">SL</div>
          <div className="font-mono text-[10px] font-bold text-[#FF1744]">
            ${setup.stopLoss.toFixed(0)}
          </div>
        </div>
        <div className="bg-[#00E676]/10 rounded-lg p-2 text-center">
          <div className="text-[9px] text-zinc-500 mb-0.5">TP1</div>
          <div className="font-mono text-[10px] font-bold text-[#00E676]">
            ${setup.takeProfit1.toFixed(0)}
          </div>
        </div>
        {setup.takeProfit2 && (
          <div className="bg-[#00BCD4]/10 rounded-lg p-2 text-center">
            <div className="text-[9px] text-zinc-500 mb-0.5">TP2</div>
            <div className="font-mono text-[10px] font-bold text-[#00BCD4]">
              ${setup.takeProfit2.toFixed(0)}
            </div>
          </div>
        )}
        {setup.takeProfit3 && (
          <div className="bg-[#7C4DFF]/10 rounded-lg p-2 text-center">
            <div className="text-[9px] text-zinc-500 mb-0.5">TP3</div>
            <div className="font-mono text-[10px] font-bold text-[#7C4DFF]">
              ${setup.takeProfit3.toFixed(0)}
            </div>
          </div>
        )}
      </div>

      {/* Risk/Reward */}
      <div className="bg-zinc-800/40 rounded-lg p-2 mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-zinc-500">
            {lang === 'ar' ? 'المخاطرة / المكافأة' : 'Risk / Reward'}
          </span>
          <span 
            className="font-mono text-xs font-bold"
            style={{ 
              color: setup.riskRewardRatio >= 2 ? '#00E676' : 
                     setup.riskRewardRatio >= 1.5 ? '#FFC107' : '#FF9800' 
            }}
          >
            1:{setup.riskRewardRatio.toFixed(1)}
          </span>
        </div>
        
        {/* Visual R:R bar */}
        <div className="flex h-2 rounded-full overflow-hidden">
          <div 
            className="bg-[#FF1744] h-full"
            style={{ width: `${(1 / (1 + setup.riskRewardRatio)) * 100}%` }}
          />
          <div 
            className="bg-[#00E676] h-full"
            style={{ width: `${(setup.riskRewardRatio / (1 + setup.riskRewardRatio)) * 100}%` }}
          />
        </div>
        
        <div className="flex justify-between mt-1">
          <span className="text-[9px] text-[#FF1744]">
            ${riskAmount.toFixed(2)}
          </span>
          <span className="text-[9px] text-[#00E676]">
            ${rewardAmount.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Confidence */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] text-zinc-500">
          {lang === 'ar' ? 'الثقة' : 'Confidence'}
        </span>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full"
              style={{ 
                width: `${setup.confidence}%`,
                backgroundColor: setup.confidence >= 70 ? '#00E676' : 
                                 setup.confidence >= 50 ? '#FFC107' : '#FF9800',
              }}
            />
          </div>
          <span className="font-mono text-xs text-white">
            {setup.confidence}%
          </span>
        </div>
      </div>

      {/* Action Button */}
      {setup.isActive ? (
        <button
          onClick={onDeactivate}
          className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-medium transition-colors"
        >
          {lang === 'ar' ? 'إغلاق الإعداد' : 'Close Setup'}
        </button>
      ) : (
        <button
          onClick={onActivate}
          className="w-full py-2 text-sm font-bold rounded-lg transition-colors"
          style={{ 
            backgroundColor: typeColor,
            color: '#000',
          }}
        >
          {lang === 'ar' ? 'تفعيل الإعداد' : 'Activate Setup'}
        </button>
      )}

      {/* Warning */}
      <div className="flex items-start gap-2 mt-3 pt-3 border-t border-zinc-800">
        <AlertTriangle className="w-3 h-3 text-[#FFC107] flex-shrink-0 mt-0.5" />
        <p className="text-[9px] text-zinc-500 leading-relaxed">
          {lang === 'ar' 
            ? 'هذا إعداد تعليمي. تداول بمسؤولية وحدد حجم المركز المناسب.'
            : 'Educational setup. Trade responsibly with proper position sizing.'}
        </p>
      </div>
    </motion.div>
  );
}

// ============================================================================
// Quick Trade Buttons
// ============================================================================

interface QuickTradeButtonsProps {
  currentPrice: number;
  onBuy?: () => void;
  onSell?: () => void;
  buyConfidence?: number;
  sellConfidence?: number;
  lang?: 'en' | 'ar';
}

export function QuickTradeButtons({
  currentPrice,
  onBuy,
  onSell,
  buyConfidence = 50,
  sellConfidence = 50,
  lang = 'ar',
}: QuickTradeButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onBuy}
        className="relative overflow-hidden bg-gradient-to-r from-[#00E676] to-[#00BCD4] rounded-xl p-3 text-black"
      >
        <div className="flex items-center justify-center gap-2">
          <TrendingUp className="w-5 h-5" />
          <div>
            <div className="font-bold text-sm">
              {lang === 'ar' ? 'شراء' : 'BUY'}
            </div>
            <div className="text-[10px] opacity-80">
              {buyConfidence}% {lang === 'ar' ? 'ثقة' : 'conf'}
            </div>
          </div>
        </div>
        
        {/* Confidence bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
          <div 
            className="h-full bg-black/30"
            style={{ width: `${buyConfidence}%` }}
          />
        </div>
      </motion.button>
      
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onSell}
        className="relative overflow-hidden bg-gradient-to-r from-[#FF1744] to-[#FF9800] rounded-xl p-3 text-white"
      >
        <div className="flex items-center justify-center gap-2">
          <TrendingDown className="w-5 h-5" />
          <div>
            <div className="font-bold text-sm">
              {lang === 'ar' ? 'بيع' : 'SELL'}
            </div>
            <div className="text-[10px] opacity-80">
              {sellConfidence}% {lang === 'ar' ? 'ثقة' : 'conf'}
            </div>
          </div>
        </div>
        
        {/* Confidence bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
          <div 
            className="h-full bg-black/30"
            style={{ width: `${sellConfidence}%` }}
          />
        </div>
      </motion.button>
    </div>
  );
}







