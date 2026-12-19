import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Clock, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface QuickTradeButtonsProps {
  currentPrice: number;
  isBullish: boolean;
  signalStrength: number;
}

export function QuickTradeButtons({ currentPrice, isBullish, signalStrength }: QuickTradeButtonsProps) {
  const handleQuickBuy = () => {
    toast.success('تم فتح صفقة شراء', {
      description: `السعر: $${currentPrice.toFixed(2)}`,
      style: {
        background: '#18181b',
        border: '1px solid #00E676',
        color: '#00E676',
      },
    });
  };

  const handleQuickSell = () => {
    toast.success('تم فتح صفقة بيع', {
      description: `السعر: $${currentPrice.toFixed(2)}`,
      style: {
        background: '#18181b',
        border: '1px solid #FF1744',
        color: '#FF1744',
      },
    });
  };

  const handleWait = () => {
    toast.info('تم تعيين تنبيه', {
      description: 'سيتم إخطارك عند ظهور فرصة أفضل',
      style: {
        background: '#18181b',
        border: '1px solid #FFC107',
        color: '#FFC107',
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-xl p-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#00BCD4]" />
          <span className="text-sm font-mono text-zinc-400">تداول سريع</span>
        </div>
        <div className="text-xs text-zinc-500 font-mono">
          ${currentPrice.toFixed(2)}
        </div>
      </div>

      {/* Quick Trade Buttons */}
      <div className="grid grid-cols-3 gap-3">
        {/* Buy Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickBuy}
          className={`relative p-4 rounded-xl font-bold transition-all ${
            isBullish && signalStrength > 60
              ? 'bg-[#00E676] text-zinc-900'
              : 'bg-[#00E67620] text-[#00E676] border border-[#00E67640]'
          }`}
        >
          {isBullish && signalStrength > 70 && (
            <motion.div
              className="absolute inset-0 rounded-xl"
              style={{ boxShadow: '0 0 20px rgba(0, 230, 118, 0.5)' }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
          <TrendingUp className="w-6 h-6 mx-auto mb-1" />
          <span className="block text-sm">شراء</span>
          <span className="block text-xs opacity-70">BUY</span>
        </motion.button>

        {/* Wait Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleWait}
          className="p-4 rounded-xl font-bold bg-[#FFC10720] text-[#FFC107] border border-[#FFC10740] transition-all"
        >
          <Clock className="w-6 h-6 mx-auto mb-1" />
          <span className="block text-sm">انتظار</span>
          <span className="block text-xs opacity-70">WAIT</span>
        </motion.button>

        {/* Sell Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleQuickSell}
          className={`relative p-4 rounded-xl font-bold transition-all ${
            !isBullish && signalStrength > 60
              ? 'bg-[#FF1744] text-white'
              : 'bg-[#FF174420] text-[#FF1744] border border-[#FF174440]'
          }`}
        >
          {!isBullish && signalStrength > 70 && (
            <motion.div
              className="absolute inset-0 rounded-xl"
              style={{ boxShadow: '0 0 20px rgba(255, 23, 68, 0.5)' }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
          <TrendingDown className="w-6 h-6 mx-auto mb-1" />
          <span className="block text-sm">بيع</span>
          <span className="block text-xs opacity-70">SELL</span>
        </motion.button>
      </div>

      {/* Quick Position Sizes */}
      <div className="mt-4 pt-3 border-t border-zinc-800/50">
        <div className="text-xs text-zinc-500 mb-2">حجم الصفقة السريع</div>
        <div className="grid grid-cols-4 gap-2">
          {['0.1', '0.5', '1.0', '2.0'].map((size) => (
            <button
              key={size}
              className="py-2 text-xs bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-400 font-mono transition-colors"
            >
              {size} لوت
            </button>
          ))}
        </div>
      </div>

      {/* Signal Recommendation */}
      {signalStrength > 50 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            isBullish 
              ? 'bg-[#00E67610] border border-[#00E67630]' 
              : 'bg-[#FF174410] border border-[#FF174430]'
          }`}
        >
          <div 
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: isBullish ? '#00E676' : '#FF1744' }}
          />
          <span 
            className="text-xs"
            style={{ color: isBullish ? '#00E676' : '#FF1744' }}
          >
            الإشارة تميل نحو {isBullish ? 'الشراء' : 'البيع'} بقوة {signalStrength}%
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}








