import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Clock, Activity } from 'lucide-react';
import { LivePriceInfo } from '../../services/SpeculationService';
import { useEffect, useState } from 'react';

interface LivePriceCardProps {
  priceInfo: LivePriceInfo;
}

export function LivePriceCard({ priceInfo }: LivePriceCardProps) {
  const [secondsAgo, setSecondsAgo] = useState(0);
  const isPositive = priceInfo.changePercent24h >= 0;

  // Calculate seconds since last update
  useEffect(() => {
    const updateSeconds = () => {
      const diff = Math.floor((Date.now() - priceInfo.lastUpdate.getTime()) / 1000);
      setSecondsAgo(diff);
    };

    updateSeconds();
    const interval = setInterval(updateSeconds, 1000);
    return () => clearInterval(interval);
  }, [priceInfo.lastUpdate]);

  // Calculate position in day range
  const dayRange = priceInfo.dayHigh - priceInfo.dayLow;
  const pricePosition = dayRange > 0 
    ? ((priceInfo.currentPrice - priceInfo.dayLow) / dayRange) * 100 
    : 50;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-5 relative overflow-hidden"
    >
      {/* Glow effect */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${isPositive ? '#00E676' : '#FF1744'}40, transparent 70%)`,
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 relative">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#00BCD4]" />
          <span className="text-sm font-mono text-zinc-400">XAU/USD</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Clock className="w-3 h-3" />
          <span>منذ {secondsAgo} ثانية</span>
        </div>
      </div>

      {/* Main Price */}
      <div className="relative mb-4">
        <motion.div
          key={priceInfo.currentPrice}
          initial={{ scale: 1.05, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-5xl font-bold font-mono tracking-tight text-white"
        >
          ${priceInfo.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </motion.div>

        {/* Price change indicator */}
        <motion.div
          initial={{ x: -10, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`flex items-center gap-2 mt-2 ${isPositive ? 'text-[#00E676]' : 'text-[#FF1744]'}`}
        >
          {isPositive ? (
            <TrendingUp className="w-5 h-5" />
          ) : (
            <TrendingDown className="w-5 h-5" />
          )}
          <span className="text-lg font-mono font-semibold">
            {isPositive ? '+' : ''}{priceInfo.change24h.toFixed(2)} ({isPositive ? '+' : ''}{priceInfo.changePercent24h.toFixed(2)}%)
          </span>
        </motion.div>
      </div>

      {/* Day High/Low Range */}
      <div className="relative pt-4 border-t border-zinc-800/50">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span>أقل: ${priceInfo.dayLow.toFixed(2)}</span>
          <span>أعلى: ${priceInfo.dayHigh.toFixed(2)}</span>
        </div>

        {/* Range bar */}
        <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
          {/* Gradient background */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to right, #FF1744, #FFC107, #00E676)',
              opacity: 0.3,
            }}
          />
          
          {/* Current price indicator */}
          <motion.div
            initial={{ left: '50%' }}
            animate={{ left: `${pricePosition}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          >
            <div className="w-4 h-4 bg-[#00BCD4] rounded-full border-2 border-white shadow-lg shadow-[#00BCD4]/50" />
          </motion.div>
        </div>

        {/* Source indicator */}
        <div className="flex items-center justify-center gap-1 mt-3 text-xs text-zinc-600">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
          <span>{priceInfo.source}</span>
        </div>
      </div>
    </motion.div>
  );
}








