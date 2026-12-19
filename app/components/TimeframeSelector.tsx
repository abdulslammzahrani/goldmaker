import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import { useState } from 'react';

interface TimeframeSelectorProps {
  onTimeframeChange?: (timeframe: string) => void;
}

export function TimeframeSelector({ onTimeframeChange }: TimeframeSelectorProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');

  const timeframes = [
    { label: '15D', value: '15m', color: '#7C4DFF' },
    { label: '1S', value: '1h', color: '#00E676' },
    { label: '4S', value: '4h', color: '#F5C518' },
    { label: '1ي', value: '1d', color: '#FF1744' },
    { label: '1أ', value: '1w', color: '#7C4DFF' }
  ];

  const handleSelect = (timeframe: string, value: string) => {
    setSelectedTimeframe(timeframe);
    onTimeframeChange?.(value);
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-4 h-4 text-[#7C4DFF]" />
        <span className="text-xs text-zinc-500 font-mono">الإطار الزمني</span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {timeframes.map((tf) => (
          <motion.button
            key={tf.label}
            onClick={() => handleSelect(tf.label, tf.value)}
            className={`py-2.5 rounded-lg font-mono font-bold text-sm transition-all ${
              selectedTimeframe === tf.label
                ? 'text-white'
                : 'bg-zinc-800/50 border border-zinc-700 text-zinc-500'
            }`}
            style={{
              backgroundColor: selectedTimeframe === tf.label ? tf.color : undefined,
              boxShadow: selectedTimeframe === tf.label ? `0 0 20px ${tf.color}40` : undefined
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {tf.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
