import { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, Bell, Activity, Clock, Droplets, Timer } from 'lucide-react';
import { ScalpingMetrics } from '../../services/SpeculationService';
import { toast } from 'sonner';

interface ScalpingToolsProps {
  metrics: ScalpingMetrics;
  currentPrice: number;
}

export function ScalpingTools({ metrics, currentPrice }: ScalpingToolsProps) {
  const [positionSize, setPositionSize] = useState(1000);
  const [targetPercent, setTargetPercent] = useState(0.5);
  const [alertPrice, setAlertPrice] = useState(currentPrice);

  // Calculate P&L
  const profitAmount = positionSize * (targetPercent / 100);
  const targetPrice = currentPrice * (1 + targetPercent / 100);

  const handleSetAlert = () => {
    toast.success('تم تعيين التنبيه', {
      description: `سيتم إخطارك عند وصول السعر إلى $${alertPrice.toFixed(2)}`,
      style: {
        background: '#18181b',
        border: '1px solid #27272a',
        color: '#00BCD4',
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Activity className="w-5 h-5 text-[#00BCD4]" />
        <span className="text-sm font-mono text-zinc-400">أدوات المضاربة السريعة</span>
      </div>

      {/* Scalping Metrics Row */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        {/* Momentum */}
        <div className="bg-zinc-800/30 rounded-lg p-3 text-center">
          <div className="text-xs text-zinc-500 mb-1">الزخم</div>
          <div 
            className="text-lg font-mono font-bold"
            style={{ 
              color: metrics.shortTermMomentum > 0 ? '#00E676' : 
                     metrics.shortTermMomentum < 0 ? '#FF1744' : '#FFC107' 
            }}
          >
            {metrics.shortTermMomentum > 0 ? '+' : ''}{metrics.shortTermMomentum}
          </div>
        </div>

        {/* RSI Short */}
        <div className="bg-zinc-800/30 rounded-lg p-3 text-center">
          <div className="text-xs text-zinc-500 mb-1">RSI</div>
          <div 
            className="text-lg font-mono font-bold"
            style={{ 
              color: metrics.rsiShortTerm < 30 ? '#00E676' : 
                     metrics.rsiShortTerm > 70 ? '#FF1744' : '#FFC107' 
            }}
          >
            {metrics.rsiShortTerm.toFixed(0)}
          </div>
        </div>

        {/* Liquidity */}
        <div className="bg-zinc-800/30 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-zinc-500 mb-1">
            <Droplets className="w-3 h-3" />
            السيولة
          </div>
          <div 
            className="text-lg font-mono font-bold"
            style={{ 
              color: metrics.liquidityScore >= 80 ? '#00E676' : 
                     metrics.liquidityScore >= 60 ? '#FFC107' : '#FF9800' 
            }}
          >
            {metrics.liquidityScore}%
          </div>
        </div>
      </div>

      {/* Optimal Window */}
      <div className="mb-5 p-3 bg-[#00BCD410] rounded-lg border border-[#00BCD430] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-[#00BCD4]" />
          <span className="text-sm text-[#00BCD4]">نافذة المضاربة المثالية</span>
        </div>
        <span className="text-lg font-mono font-bold text-[#00BCD4]">
          {metrics.optimalScalpWindow} دقيقة
        </span>
      </div>

      {/* P&L Calculator */}
      <div className="mb-5 p-4 bg-zinc-800/20 rounded-lg">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-4 h-4 text-[#7C4DFF]" />
          <span className="text-sm text-zinc-400">حاسبة الربح</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs text-zinc-500 block mb-1">حجم المركز ($)</label>
            <input
              type="number"
              value={positionSize}
              onChange={(e) => setPositionSize(Number(e.target.value))}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-[#7C4DFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 block mb-1">الهدف (%)</label>
            <input
              type="number"
              step="0.1"
              value={targetPercent}
              onChange={(e) => setTargetPercent(Number(e.target.value))}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-[#7C4DFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-800/50 rounded-lg p-3">
            <div className="text-xs text-zinc-500 mb-1">السعر المستهدف</div>
            <div className="text-lg font-mono font-bold text-white">
              ${targetPrice.toFixed(2)}
            </div>
          </div>
          <div className="bg-[#00E67620] rounded-lg p-3">
            <div className="text-xs text-zinc-500 mb-1">الربح المتوقع</div>
            <div className="text-lg font-mono font-bold text-[#00E676]">
              +${profitAmount.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Alert */}
      <div className="p-4 bg-zinc-800/20 rounded-lg">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-[#FFC107]" />
          <span className="text-sm text-zinc-400">تنبيه سعري سريع</span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.01"
            value={alertPrice}
            onChange={(e) => setAlertPrice(Number(e.target.value))}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-[#FFC107] focus:outline-none"
            placeholder="سعر التنبيه"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSetAlert}
            className="px-4 py-2 bg-[#FFC10720] border border-[#FFC10740] rounded-lg text-[#FFC107] font-semibold hover:bg-[#FFC10730] transition-colors"
          >
            تعيين
          </motion.button>
        </div>

        <div className="flex items-center gap-2 mt-3">
          {[currentPrice - 5, currentPrice - 2, currentPrice + 2, currentPrice + 5].map((price) => (
            <button
              key={price}
              onClick={() => setAlertPrice(price)}
              className="flex-1 py-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-400 font-mono transition-colors"
            >
              ${price.toFixed(0)}
            </button>
          ))}
        </div>
      </div>

      {/* Price Velocity */}
      <div className="mt-4 pt-4 border-t border-zinc-800/50">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">سرعة السعر</span>
          <span 
            className="font-mono font-bold"
            style={{ 
              color: metrics.priceVelocity > 0 ? '#00E676' : 
                     metrics.priceVelocity < 0 ? '#FF1744' : '#FFC107' 
            }}
          >
            {metrics.priceVelocity > 0 ? '+' : ''}{metrics.priceVelocity.toFixed(3)} $/ث
          </span>
        </div>
        <div className="flex items-center justify-between text-xs mt-2">
          <span className="text-zinc-500">الفرق التقديري</span>
          <span className="font-mono text-zinc-400">${metrics.spreadEstimate.toFixed(2)}</span>
        </div>
      </div>
    </motion.div>
  );
}








