import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Radio, AlertTriangle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface SignalCardProps {
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium';
  timeRemaining: number; // in seconds
  isBullish?: boolean; // New prop to show if red event is actually bullish for gold
}

export function SignalCard({ title, description, severity, timeRemaining: initialTime, isBullish = false }: SignalCardProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const progress = (timeRemaining / initialTime) * 100;
  
  const severityColors = {
    critical: '#FF1744',
    high: '#F5C518',
    medium: '#7C4DFF'
  };

  const color = severityColors[severity];

  const handleExecuteTrade = () => {
    toast.success('تم تنفيذ الصفقة', {
      description: `تم فتح صفقة تجريبية لـ ${title}`,
      style: {
        background: '#18181b',
        border: '1px solid #27272a',
        color: '#00E676',
      },
      duration: 3000,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-5 overflow-hidden"
    >
      {/* Animated Border Glow */}
      <motion.div
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          boxShadow: `inset 0 0 20px ${color}20`
        }}
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
          >
            <Radio className="w-6 h-6" style={{ color }} />
          </motion.div>
          <div>
            <div className="text-sm font-mono text-white tracking-wider mb-1">
              تم كشف إشارة
            </div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold tracking-tight text-lg text-white" style={{ color }}>
                {title}
              </h3>
              {/* Bullish Driver Badge */}
              {isBullish && severity === 'critical' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E676]/10 border border-[#00E676]/30"
                >
                  <TrendingUp className="w-4 h-4 text-[#00E676]" /> {/* Increased from w-3 h-3 */}
                  <span className="text-xs font-mono font-bold text-[#00E676] tracking-wide"> {/* Increased from text-[10px] */}
                    محرك صعودي
                  </span>
                </motion.div>
              )}
            </div>
          </div>
        </div>
        <AlertTriangle className="w-5 h-5 text-white" />
      </div>

      {/* Description */}
      <p className="text-zinc-300 text-base mb-3 leading-relaxed"> {/* Increased from text-sm */}
        {description}
      </p>

      {/* Timer */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-mono text-white">تضاؤل الإشارة</span>
          <span className="text-sm font-mono font-bold" style={{ color }}>
            {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
          </span>
        </div>
        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full"
            style={{ 
              backgroundColor: color,
              width: `${progress}%`
            }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      {/* Action Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleExecuteTrade}
        className="w-full py-3 font-bold tracking-wide transition-all rounded-md font-mono text-base" // Increased from text-sm
        style={{
          backgroundColor: `${color}15`,
          border: `1px solid ${color}40`,
          color: color
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = `${color}25`;
          e.currentTarget.style.borderColor = color;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = `${color}15`;
          e.currentTarget.style.borderColor = `${color}40`;
        }}
      >
        ⚡ تنفيذ الصفقة
      </motion.button>
    </motion.div>
  );
}