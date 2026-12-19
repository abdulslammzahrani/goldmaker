import { motion } from 'motion/react';
import { Target, Shield, TrendingUp, Scale, Wallet, CheckCircle, AlertCircle } from 'lucide-react';
import { EntryExitPoints } from '../../services/SpeculationService';

interface EntryExitPanelProps {
  points: EntryExitPoints;
  isBullish: boolean;
}

export function EntryExitPanel({ points, isBullish }: EntryExitPanelProps) {
  const isGoodEntry = Math.abs(points.entryDeviation) < 0.3;
  const entryColor = isGoodEntry ? '#00E676' : points.entryDeviation > 0.5 ? '#FF9800' : '#00BCD4';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-zinc-900 to-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#00BCD4]" />
          <span className="font-medium text-white">نقاط الدخول والخروج</span>
        </div>
        <div 
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
          style={{ 
            backgroundColor: `${entryColor}20`,
            color: entryColor,
          }}
        >
          {isGoodEntry ? (
            <>
              <CheckCircle className="w-3 h-3" />
              دخول مثالي
            </>
          ) : (
            <>
              <AlertCircle className="w-3 h-3" />
              {points.entryDeviation > 0 ? 'انتظر' : 'فرصة'}
            </>
          )}
        </div>
      </div>

      {/* Entry Prices */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-800/40 rounded-xl p-4 text-center">
          <div className="text-xs text-zinc-500 mb-2">السعر الحالي</div>
          <div className="text-2xl font-mono font-bold text-white">
            ${points.currentPrice.toFixed(2)}
          </div>
        </div>
        <div 
          className="rounded-xl p-4 text-center"
          style={{ backgroundColor: `${entryColor}15` }}
        >
          <div className="text-xs text-zinc-500 mb-2">الدخول المثالي</div>
          <div 
            className="text-2xl font-mono font-bold"
            style={{ color: entryColor }}
          >
            ${points.idealEntry.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Targets Row */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-[#00E676]" />
          <span className="text-sm text-zinc-400">أهداف الربح</span>
        </div>
        
        <div className="flex gap-2">
          {[
            { label: 'TP1', value: points.takeProfit1 },
            { label: 'TP2', value: points.takeProfit2 },
            { label: 'TP3', value: points.takeProfit3 },
          ].map((tp, idx) => (
            <motion.div
              key={tp.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex-1 bg-[#00E67610] border border-[#00E67630] rounded-xl p-3 text-center"
            >
              <div className="text-[10px] text-zinc-500 mb-1">{tp.label}</div>
              <div className="text-sm font-mono font-bold text-[#00E676]">
                ${tp.value.toFixed(0)}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stop Loss */}
      <div className="bg-[#FF174410] border border-[#FF174430] rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#FF1744]" />
          <div>
            <div className="text-sm font-medium text-[#FF1744]">وقف الخسارة</div>
            <div className="text-xs text-zinc-500">ديناميكي: ${points.dynamicStopLoss.toFixed(2)}</div>
          </div>
        </div>
        <div className="text-2xl font-mono font-bold text-[#FF1744]">
          ${points.stopLoss.toFixed(2)}
        </div>
      </div>

      {/* Bottom Stats */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="flex items-center gap-3 bg-zinc-800/30 rounded-xl p-3">
          <Scale className="w-5 h-5 text-zinc-500" />
          <div>
            <div className="text-xs text-zinc-500">المخاطرة/المكافأة</div>
            <div 
              className="text-lg font-mono font-bold"
              style={{ 
                color: points.riskRewardRatio >= 2 ? '#00E676' : 
                       points.riskRewardRatio >= 1.5 ? '#FFC107' : '#FF9800' 
              }}
            >
              1:{points.riskRewardRatio.toFixed(1)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-zinc-800/30 rounded-xl p-3">
          <Wallet className="w-5 h-5 text-zinc-500" />
          <div>
            <div className="text-xs text-zinc-500">حجم المركز</div>
            <div className="text-lg font-mono font-bold text-[#00BCD4]">
              {points.suggestedPositionSize.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
