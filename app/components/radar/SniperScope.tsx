import { motion } from 'motion/react';
import { CountUpNumber } from '../CountUpNumber';

interface SniperScopeProps {
  decision: 'STRONG BUY' | 'STRONG SELL' | 'HOLD' | 'BUY' | 'SELL';
  confidence: number;
}

export function SniperScope({ decision, confidence }: SniperScopeProps) {
  const getColor = () => {
    switch (decision) {
      case 'STRONG BUY':
      case 'BUY':
        return '#00E676';
      case 'STRONG SELL':
      case 'SELL':
        return '#FF1744';
      default:
        return '#F5C518';
    }
  };

  const getArabicDecision = () => {
    switch (decision) {
      case 'STRONG BUY':
        return 'شراء قوي';
      case 'BUY':
        return 'شراء';
      case 'STRONG SELL':
        return 'بيع قوي';
      case 'SELL':
        return 'بيع';
      default:
        return 'انتظار';
    }
  };

  const color = getColor();

  return (
    <motion.div 
      className="relative py-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Container with glassmorphism */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 relative overflow-hidden">
        
        {/* Scanline overlay */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="w-full h-full" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
          }} />
        </div>

        {/* Header with decision and confidence */}
        <div className="flex items-center justify-between mb-4 relative z-10">
          <motion.div
            animate={{
              scale: [1, 1.02, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div 
              className="font-bold tracking-tight text-3xl" // Increased from text-2xl
              style={{ 
                color: color,
                fontFamily: 'Inter, sans-serif',
              }}
            >
              {getArabicDecision()}
            </div>
          </motion.div>

          <div className="text-left">
            <div className="text-white text-sm tracking-wider font-mono mb-1">
              الثقة
            </div>
            <div 
              className="font-mono text-4xl font-bold"
              style={{ color: color }}
            >
              <CountUpNumber end={confidence} duration={1500} suffix="%" />
            </div>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="relative">
          {/* Background bar */}
          <div className="w-full h-4 bg-zinc-800/50 rounded-full overflow-hidden relative">
            
            {/* Pulsing glow behind bar */}
            <motion.div
              className="absolute inset-0 blur-xl"
              animate={{
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              style={{ backgroundColor: color }}
            />

            {/* Progress fill */}
            <motion.div
              className="h-full rounded-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${confidence}%` }}
              transition={{ 
                duration: 1.5, 
                ease: "easeOut",
                delay: 0.2
              }}
              style={{ 
                backgroundColor: color,
                boxShadow: `0 0 20px ${color}80`
              }}
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)`,
                }}
                animate={{
                  x: ['-100%', '200%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                  repeatDelay: 1
                }}
              />
            </motion.div>
          </div>

          {/* Percentage markers */}
          <div className="flex justify-between mt-2 px-1">
            {[0, 25, 50, 75, 100].map((mark) => (
              <div 
                key={mark}
                className="text-sm font-mono text-white"
              >
                {mark}
              </div>
            ))}
          </div>
        </div>

        {/* Optional: Status text */}
        <div className="mt-4 text-center">
          <div className="text-sm text-white font-mono">
            {confidence >= 90 ? 'مستوى ثقة استثنائي' : confidence >= 75 ? 'مستوى ثقة عالي' : 'مستوى ثقة متوسط'}
          </div>
        </div>
      </div>
    </motion.div>
  );
}