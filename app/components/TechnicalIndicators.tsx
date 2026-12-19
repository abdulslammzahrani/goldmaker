import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Activity, Minus } from 'lucide-react';
import { useState, useEffect } from 'react';

interface IndicatorData {
  rsi: number;
  rsiSignal: 'شراء' | 'بيع' | 'محايد';
  macd: {
    value: number;
    signal: number;
    histogram: number;
    trend: 'صاعد' | 'هابط';
  };
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
    position: 'فوق' | 'وسط' | 'تحت';
  };
}

export function TechnicalIndicators() {
  const [indicators, setIndicators] = useState<IndicatorData>({
    rsi: 67.5,
    rsiSignal: 'محايد',
    macd: {
      value: 12.3,
      signal: 10.5,
      histogram: 1.8,
      trend: 'صاعد'
    },
    bollingerBands: {
      upper: 2698.50,
      middle: 2687.45,
      lower: 2676.40,
      position: 'وسط'
    }
  });

  // Simulate indicator updates
  useEffect(() => {
    const interval = setInterval(() => {
      setIndicators(prev => ({
        ...prev,
        rsi: Math.min(100, Math.max(0, prev.rsi + (Math.random() - 0.5) * 5)),
        rsiSignal: prev.rsi > 70 ? 'بيع' : prev.rsi < 30 ? 'شراء' : 'محايد',
        macd: {
          ...prev.macd,
          value: prev.macd.value + (Math.random() - 0.5) * 2,
          signal: prev.macd.signal + (Math.random() - 0.5) * 1.5,
          histogram: prev.macd.value - prev.macd.signal,
          trend: prev.macd.histogram > 0 ? 'صاعد' : 'هابط'
        },
        bollingerBands: {
          upper: prev.bollingerBands.middle + 11,
          middle: prev.bollingerBands.middle + (Math.random() - 0.5) * 2,
          lower: prev.bollingerBands.middle - 11,
          position: 'وسط'
        }
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getRSIColor = () => {
    if (indicators.rsi > 70) return '#FF1744';
    if (indicators.rsi < 30) return '#00E676';
    return '#F5C518';
  };

  const getRSILevel = () => {
    if (indicators.rsi > 70) return 'ذروة شراء';
    if (indicators.rsi < 30) return 'ذروة بيع';
    return 'محايد';
  };

  return (
    <div className="space-y-3">
      {/* RSI */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#7C4DFF]" />
            <h3 className="font-bold text-white text-sm">RSI (14)</h3>
          </div>
          <div 
            className="text-xs font-mono px-2 py-1 rounded"
            style={{
              backgroundColor: `${getRSIColor()}20`,
              color: getRSIColor()
            }}
          >
            {getRSILevel()}
          </div>
        </div>

        {/* RSI Bar */}
        <div className="mb-2">
          <div className="flex justify-between text-xs text-zinc-600 font-mono mb-1">
            <span>0</span>
            <span>30</span>
            <span>50</span>
            <span>70</span>
            <span>100</span>
          </div>
          <div className="relative h-3 bg-zinc-950 rounded-full overflow-hidden">
            {/* Zones */}
            <div className="absolute inset-0 flex">
              <div className="flex-[30] bg-[#00E676]/10" />
              <div className="flex-[40] bg-zinc-800/30" />
              <div className="flex-[30] bg-[#FF1744]/10" />
            </div>
            {/* RSI Position */}
            <motion.div
              className="absolute top-0 bottom-0 w-1 rounded-full"
              style={{ 
                backgroundColor: getRSIColor(),
                boxShadow: `0 0 10px ${getRSIColor()}`
              }}
              animate={{
                left: `${indicators.rsi}%`
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="text-center">
          <span 
            className="font-mono font-bold text-2xl"
            style={{ color: getRSIColor() }}
          >
            {indicators.rsi.toFixed(1)}
          </span>
        </div>
      </motion.div>

      {/* MACD */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {indicators.macd.trend === 'صاعد' ? (
              <TrendingUp className="w-4 h-4 text-[#00E676]" />
            ) : (
              <TrendingDown className="w-4 h-4 text-[#FF1744]" />
            )}
            <h3 className="font-bold text-white text-sm">MACD (12,26,9)</h3>
          </div>
          <div 
            className={`text-xs font-mono px-2 py-1 rounded ${
              indicators.macd.trend === 'صاعد'
                ? 'bg-[#00E676]/20 text-[#00E676]'
                : 'bg-[#FF1744]/20 text-[#FF1744]'
            }`}
          >
            {indicators.macd.trend}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="text-xs text-zinc-500 mb-1">MACD</div>
            <div className="font-mono font-bold text-white">
              {indicators.macd.value.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-1">إشارة</div>
            <div className="font-mono font-bold text-[#F5C518]">
              {indicators.macd.signal.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-1">الهستوجرام</div>
            <div 
              className={`font-mono font-bold ${
                indicators.macd.histogram > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
              }`}
            >
              {indicators.macd.histogram.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Histogram Visualization */}
        <div className="mt-3 flex items-center justify-center gap-1 h-12">
          {Array.from({ length: 20 }).map((_, i) => {
            const height = Math.abs(Math.sin((i + indicators.macd.histogram) / 3)) * 100;
            const isPositive = Math.sin((i + indicators.macd.histogram) / 3) > 0;
            return (
              <motion.div
                key={i}
                className="w-1 rounded-t"
                style={{
                  height: `${height}%`,
                  backgroundColor: isPositive ? '#00E676' : '#FF1744',
                  opacity: 0.5 + (height / 200)
                }}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ delay: i * 0.02 }}
              />
            );
          })}
        </div>
      </motion.div>

      {/* Bollinger Bands */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Minus className="w-4 h-4 text-[#7C4DFF]" />
            <h3 className="font-bold text-white text-sm">Bollinger Bands (20,2)</h3>
          </div>
          <div className="text-xs font-mono px-2 py-1 rounded bg-zinc-800 text-zinc-400">
            {indicators.bollingerBands.position}
          </div>
        </div>

        <div className="space-y-2">
          {/* Upper Band */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">النطاق العلوي</span>
            <span className="font-mono font-bold text-[#FF1744]">
              ${indicators.bollingerBands.upper.toFixed(2)}
            </span>
          </div>

          {/* Visual Bands */}
          <div className="relative h-16 bg-zinc-950 rounded-lg overflow-hidden">
            {/* Upper zone */}
            <div className="absolute top-0 left-0 right-0 h-[20%] bg-[#FF1744]/10 border-b border-[#FF1744]/30" />
            {/* Middle zone */}
            <div className="absolute top-[20%] left-0 right-0 h-[60%] bg-zinc-800/20" />
            {/* Lower zone */}
            <div className="absolute bottom-0 left-0 right-0 h-[20%] bg-[#00E676]/10 border-t border-[#00E676]/30" />
            
            {/* Current Price Position */}
            <motion.div
              className="absolute left-0 right-0 h-0.5 bg-[#F5C518]"
              style={{
                boxShadow: '0 0 10px #F5C518',
                top: '50%'
              }}
              animate={{
                top: `${((indicators.bollingerBands.upper - indicators.bollingerBands.middle) / (indicators.bollingerBands.upper - indicators.bollingerBands.lower)) * 100}%`
              }}
            >
              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#F5C518]" />
            </motion.div>
          </div>

          {/* Middle Band */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">الوسط (MA)</span>
            <span className="font-mono font-bold text-[#F5C518]">
              ${indicators.bollingerBands.middle.toFixed(2)}
            </span>
          </div>

          {/* Lower Band */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">النطاق السفلي</span>
            <span className="font-mono font-bold text-[#00E676]">
              ${indicators.bollingerBands.lower.toFixed(2)}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
