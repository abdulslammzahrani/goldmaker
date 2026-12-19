import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Target, Shield, TrendingUp, Clock, Zap, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ActiveSignal, getSignalColor, formatTimeRemaining } from '../../services/SpeculationService';
import { toast } from 'sonner';

interface ActiveSignalCardProps {
  signal: ActiveSignal | null;
}

export function ActiveSignalCard({ signal }: ActiveSignalCardProps) {
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (!signal) return;

    const updateTime = () => {
      setTimeRemaining(formatTimeRemaining(signal.validUntil));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [signal]);

  if (!signal) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-zinc-900 to-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-2xl p-8 text-center"
      >
        <motion.div 
          className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-zinc-800/50 flex items-center justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <Clock className="w-10 h-10 text-zinc-600" />
        </motion.div>
        <h3 className="text-xl font-bold text-zinc-300 mb-2">
          لا توجد إشارة نشطة
        </h3>
        <p className="text-sm text-zinc-500 max-w-xs mx-auto">
          جارِ تحليل السوق... انتظر ظهور إشارة جديدة
        </p>
        <div className="mt-6 flex justify-center gap-2">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-zinc-700"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </motion.div>
    );
  }

  const color = getSignalColor(signal.type);
  const isBuy = signal.type === 'buy' || signal.type === 'strong_buy';
  const isStrong = signal.type === 'strong_buy' || signal.type === 'strong_sell';

  const handleExecuteTrade = () => {
    toast.success(isBuy ? 'تم تنفيذ صفقة الشراء' : 'تم تنفيذ صفقة البيع', {
      description: `السعر: $${signal.targetPrice.toFixed(2)}`,
      style: {
        background: '#18181b',
        border: `1px solid ${color}`,
        color: color,
      },
      duration: 3000,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-zinc-900 to-zinc-900/50 backdrop-blur-md border-2 rounded-2xl p-5 overflow-hidden"
      style={{ borderColor: `${color}50` }}
    >
      {/* Background Glow */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 30% 20%, ${color}30, transparent 50%)`,
        }}
      />

      {/* Animated Border Glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ boxShadow: `inset 0 0 40px ${color}15, 0 0 30px ${color}10` }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Content */}
      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center relative"
              style={{ backgroundColor: `${color}25` }}
            >
              {isBuy ? (
                <ArrowUpRight className="w-7 h-7" style={{ color }} />
              ) : (
                <ArrowDownRight className="w-7 h-7" style={{ color }} />
              )}
              {isStrong && (
                <motion.div
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: color }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  <Zap className="w-2.5 h-2.5 text-black" />
                </motion.div>
              )}
            </motion.div>

            <div>
              <div 
                className="text-2xl font-bold mb-1"
                style={{ color }}
              >
                {signal.type === 'strong_buy' && 'شراء قوي'}
                {signal.type === 'buy' && 'إشارة شراء'}
                {signal.type === 'strong_sell' && 'بيع قوي'}
                {signal.type === 'sell' && 'إشارة بيع'}
                {signal.type === 'hold' && 'انتظار'}
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timeRemaining}</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-zinc-600" />
                <span>قوة {signal.strength}%</span>
              </div>
            </div>
          </div>

          {isStrong && (
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${color}20` }}
            >
              <AlertTriangle className="w-5 h-5" style={{ color }} />
            </motion.div>
          )}
        </div>

        {/* Strength Bar */}
        <div className="mb-5">
          <div className="h-2.5 bg-zinc-800/80 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${signal.strength}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full relative"
              style={{ 
                background: `linear-gradient(90deg, ${color}90, ${color})`,
                boxShadow: `0 0 20px ${color}80`,
              }}
            >
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{ background: `linear-gradient(90deg, transparent, ${color}50)` }}
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </motion.div>
          </div>
        </div>

        {/* Key Metrics - Horizontal */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div 
            className="rounded-xl p-3 text-center"
            style={{ backgroundColor: `${color}15` }}
          >
            <div className="text-xs text-zinc-400 mb-1">الربح</div>
            <div 
              className="text-xl font-mono font-bold"
              style={{ color }}
            >
              +{signal.expectedProfit.toFixed(1)}%
            </div>
          </div>

          <div className="bg-zinc-800/40 rounded-xl p-3 text-center">
            <div className="text-xs text-zinc-400 mb-1">الهدف</div>
            <div className="text-xl font-mono font-bold text-white">
              ${signal.targetPrice.toFixed(0)}
            </div>
          </div>

          <div className="bg-[#FF174415] rounded-xl p-3 text-center">
            <div className="text-xs text-zinc-400 mb-1">الإيقاف</div>
            <div className="text-xl font-mono font-bold text-[#FF1744]">
              ${signal.stopLoss.toFixed(0)}
            </div>
          </div>
        </div>

        {/* Execute Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExecuteTrade}
          className="w-full py-4 font-bold tracking-wide transition-all rounded-xl text-lg flex items-center justify-center gap-3 relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${color}30, ${color}15)`,
            border: `2px solid ${color}`,
            color: color,
          }}
        >
          {/* Button Shine Effect */}
          <motion.div
            className="absolute inset-0"
            style={{ 
              background: `linear-gradient(90deg, transparent, ${color}20, transparent)`,
            }}
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          />
          
          <Zap className="w-5 h-5 relative" />
          <span className="relative">{signal.recommendationAr}</span>
        </motion.button>

        {/* Reasons - Compact */}
        {signal.reasonsAr.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {signal.reasonsAr.slice(0, 2).map((reason, idx) => (
              <div 
                key={idx} 
                className="text-xs px-3 py-1.5 rounded-full bg-zinc-800/50 text-zinc-400 border border-zinc-700/50"
              >
                {reason.length > 40 ? reason.substring(0, 40) + '...' : reason}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
