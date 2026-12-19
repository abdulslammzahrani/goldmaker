import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Pattern {
  id: string;
  name: string;
  nameAr: string;
  type: 'bullish' | 'bearish';
  confidence: number;
  detected: boolean;
}

export function PatternRecognition() {
  const [patterns, setPatterns] = useState<Pattern[]>([
    { id: '1', name: 'Hammer', nameAr: 'المطرقة', type: 'bullish', confidence: 87, detected: true },
    { id: '2', name: 'Shooting Star', nameAr: 'النجمة الشهابية', type: 'bearish', confidence: 0, detected: false },
    { id: '3', name: 'Engulfing', nameAr: 'الابتلاع', type: 'bullish', confidence: 72, detected: true },
    { id: '4', name: 'Doji', nameAr: 'الدوجي', type: 'bullish', confidence: 0, detected: false },
    { id: '5', name: 'Morning Star', nameAr: 'نجمة الصباح', type: 'bullish', confidence: 94, detected: true },
    { id: '6', name: 'Evening Star', nameAr: 'نجمة المساء', type: 'bearish', confidence: 0, detected: false },
    { id: '7', name: 'Head & Shoulders', nameAr: 'الرأس والكتفين', type: 'bearish', confidence: 0, detected: false },
    { id: '8', name: 'Double Top', nameAr: 'القمة المزدوجة', type: 'bearish', confidence: 0, detected: false },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPatterns(prev => prev.map(pattern => {
        const shouldDetect = Math.random() > 0.5;
        const newConfidence = shouldDetect ? Math.floor(Math.random() * 30) + 70 : 0;
        return {
          ...pattern,
          detected: shouldDetect,
          confidence: newConfidence,
        };
      }));
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const detectedPatterns = patterns.filter(p => p.detected);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#7C4DFF]" />
          <span className="text-xs font-mono text-zinc-500 tracking-wider">
            كاشف الأنماط
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Detected Patterns Count */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">الأنماط المكتشفة</span>
          <motion.span
            key={detectedPatterns.length}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="font-mono text-2xl font-bold text-[#7C4DFF]"
          >
            {detectedPatterns.length}/8
          </motion.span>
        </div>
      </motion.div>

      {/* Patterns List */}
      <div className="space-y-2">
        {patterns.map((pattern, idx) => (
          <motion.div
            key={pattern.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`bg-zinc-900/30 backdrop-blur-sm border rounded-lg p-3 transition-all ${
              pattern.detected
                ? pattern.type === 'bullish'
                  ? 'border-[#00E676]/30'
                  : 'border-[#FF1744]/30'
                : 'border-zinc-800/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {pattern.detected ? (
                  pattern.type === 'bullish' ? (
                    <TrendingUp className="w-5 h-5 text-[#00E676]" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-[#FF1744]" />
                  )
                ) : (
                  <div className="w-5 h-5 rounded-full bg-zinc-800" />
                )}
                <div>
                  <div className="font-bold text-sm text-white">{pattern.nameAr}</div>
                  <div className="text-xs text-zinc-600 font-mono">{pattern.name}</div>
                </div>
              </div>

              {pattern.detected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-left"
                >
                  <div
                    className="text-xs font-mono font-bold"
                    style={{
                      color: pattern.type === 'bullish' ? '#00E676' : '#FF1744',
                    }}
                  >
                    {pattern.confidence}%
                  </div>
                  <div className="text-xs text-zinc-600">الثقة</div>
                </motion.div>
              )}
            </div>

            {/* Confidence Bar */}
            {pattern.detected && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                className="mt-3"
              >
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pattern.confidence}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor: pattern.type === 'bullish' ? '#00E676' : '#FF1744',
                    }}
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
