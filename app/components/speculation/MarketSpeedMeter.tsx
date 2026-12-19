import { motion } from 'motion/react';
import { Gauge, Zap } from 'lucide-react';
import { MarketSpeedInfo, MarketSpeed } from '../../services/SpeculationService';

interface MarketSpeedMeterProps {
  speedInfo: MarketSpeedInfo;
}

const speedConfig: Record<MarketSpeed, {
  label: string;
  color: string;
  position: number; // 0-100
  icon: string;
}> = {
  slow: { label: 'بطيء', color: '#00E676', position: 15, icon: '🐢' },
  moderate: { label: 'متوسط', color: '#FFC107', position: 40, icon: '🚶' },
  fast: { label: 'سريع', color: '#FF9800', position: 70, icon: '🏃' },
  volatile: { label: 'متقلب جداً', color: '#FF1744', position: 90, icon: '⚡' },
};

export function MarketSpeedMeter({ speedInfo }: MarketSpeedMeterProps) {
  const config = speedConfig[speedInfo.speed];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-4"
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Gauge className="w-4 h-4 text-[#00BCD4]" />
        <span className="text-xs font-mono text-zinc-400">سرعة السوق</span>
      </div>

      {/* Speed Gauge */}
      <div className="relative mb-4">
        {/* Gauge background */}
        <div className="h-3 rounded-full overflow-hidden relative">
          <div 
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to right, #00E676 0%, #FFC107 33%, #FF9800 66%, #FF1744 100%)',
              opacity: 0.3,
            }}
          />
          
          {/* Speed indicator */}
          <motion.div
            initial={{ left: '0%' }}
            animate={{ left: `${config.position}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-5 h-5 rounded-full border-2 border-white shadow-lg flex items-center justify-center"
              style={{ 
                backgroundColor: config.color,
                boxShadow: `0 0 15px ${config.color}80`,
              }}
            >
              <Zap className="w-3 h-3 text-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Speed labels */}
        <div className="flex items-center justify-between mt-2 text-[10px] text-zinc-600">
          <span>بطيء</span>
          <span>متوسط</span>
          <span>سريع</span>
          <span>متقلب</span>
        </div>
      </div>

      {/* Current Speed */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{config.icon}</span>
          <span 
            className="text-lg font-bold"
            style={{ color: config.color }}
          >
            {config.label}
          </span>
        </div>

        <div className="text-left">
          <div className="text-xs text-zinc-500">التقلب</div>
          <div 
            className="text-sm font-mono font-bold"
            style={{ color: config.color }}
          >
            {speedInfo.volatilityPercent.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-3 pt-3 border-t border-zinc-800/50">
        <p className="text-xs text-zinc-400 leading-relaxed">
          {speedInfo.descriptionAr}
        </p>
      </div>
    </motion.div>
  );
}








