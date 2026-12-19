import { motion } from 'motion/react';
import { TrendInfo, TrendDirection } from '../../services/SpeculationService';

interface TrendIndicatorProps {
  trend: TrendInfo;
}

const trendConfig: Record<TrendDirection, { 
  arrow: string; 
  color: string; 
  bgColor: string;
  rotation: number;
}> = {
  strong_bullish: { arrow: '↑', color: '#00E676', bgColor: '#00E67620', rotation: 0 },
  bullish: { arrow: '↗', color: '#69F0AE', bgColor: '#69F0AE20', rotation: 45 },
  neutral: { arrow: '→', color: '#FFC107', bgColor: '#FFC10720', rotation: 90 },
  bearish: { arrow: '↘', color: '#FF5252', bgColor: '#FF525220', rotation: 135 },
  strong_bearish: { arrow: '↓', color: '#FF1744', bgColor: '#FF174420', rotation: 180 },
};

export function TrendIndicator({ trend }: TrendIndicatorProps) {
  const config = trendConfig[trend.direction];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm font-mono text-zinc-400">مؤشر الاتجاه</span>
      </div>

      {/* Main Arrow */}
      <div className="flex items-center gap-4 mb-4">
        <motion.div
          initial={{ scale: 0.5, rotate: 0 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', bounce: 0.4 }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: config.bgColor }}
        >
          <motion.span
            animate={{
              y: trend.direction.includes('bullish') ? [-2, 2, -2] : 
                 trend.direction.includes('bearish') ? [2, -2, 2] : [0, 0, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="text-4xl font-bold"
            style={{ color: config.color }}
          >
            {config.arrow}
          </motion.span>
        </motion.div>

        <div className="flex-1">
          <div 
            className="text-lg font-bold mb-1"
            style={{ color: config.color }}
          >
            {trend.direction === 'strong_bullish' && 'صاعد قوي'}
            {trend.direction === 'bullish' && 'صاعد معتدل'}
            {trend.direction === 'neutral' && 'محايد'}
            {trend.direction === 'bearish' && 'هابط معتدل'}
            {trend.direction === 'strong_bearish' && 'هابط قوي'}
          </div>
          <div className="text-sm text-zinc-400">
            {trend.descriptionAr}
          </div>
        </div>
      </div>

      {/* Strength Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>قوة الاتجاه</span>
          <span className="font-mono font-bold" style={{ color: config.color }}>
            {trend.strength}%
          </span>
        </div>
        
        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${trend.strength}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ 
              backgroundColor: config.color,
              boxShadow: `0 0 10px ${config.color}80`,
            }}
          />
        </div>

        {/* Strength labels */}
        <div className="flex items-center justify-between text-[10px] text-zinc-600">
          <span>ضعيف</span>
          <span>متوسط</span>
          <span>قوي</span>
        </div>
      </div>
    </motion.div>
  );
}








