import { motion } from 'motion/react';
import { Eye, TrendingUp, TrendingDown, Zap, AlertTriangle } from 'lucide-react';
import { CountUpNumber } from '../CountUpNumber';

interface DarkPoolTrade {
  id: string;
  type: 'شراء' | 'بيع';
  size: number;
  price: number;
  timestamp: string;
  institution: string;
  impact: 'عالي' | 'متوسط' | 'منخفض';
}

export function DarkPoolData() {
  const darkPoolTrades: DarkPoolTrade[] = [
    {
      id: '1',
      type: 'شراء',
      size: 250000,
      price: 2687.45,
      timestamp: 'منذ 2 دقيقة',
      institution: 'Goldman Sachs',
      impact: 'عالي'
    },
    {
      id: '2',
      type: 'بيع',
      size: 180000,
      price: 2686.20,
      timestamp: 'منذ 15 دقيقة',
      institution: 'JP Morgan',
      impact: 'متوسط'
    },
    {
      id: '3',
      type: 'شراء',
      size: 320000,
      price: 2685.10,
      timestamp: 'منذ 28 دقيقة',
      institution: 'BlackRock',
      impact: 'عالي'
    }
  ];

  const totalBuyVolume = darkPoolTrades
    .filter(t => t.type === 'شراء')
    .reduce((sum, t) => sum + t.size, 0);

  const totalSellVolume = darkPoolTrades
    .filter(t => t.type === 'بيع')
    .reduce((sum, t) => sum + t.size, 0);

  const netVolume = totalBuyVolume - totalSellVolume;
  const sentiment = netVolume > 0 ? 'صاعد' : 'هابط';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-[#7C4DFF]/10 to-zinc-900/50 backdrop-blur-md border border-[#7C4DFF]/30 rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#7C4DFF]/20 bg-zinc-950/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#7C4DFF]" />
            <h3 className="font-bold text-white">Dark Pool Intelligence</h3>
          </div>
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
            className="w-2 h-2 rounded-full bg-[#7C4DFF]"
          />
        </div>
        <p className="text-xs text-[#7C4DFF]/70 font-mono mt-1">
          تحركات المؤسسات الكبرى • حصري لـ God Mode
        </p>
      </div>

      {/* Volume Summary */}
      <div className="p-4 bg-zinc-950/30 grid grid-cols-3 gap-3">
        <div>
          <div className="text-xs text-zinc-500 mb-1">شراء</div>
          <div className="font-mono font-bold text-[#00E676]">
            <CountUpNumber end={totalBuyVolume / 1000} decimals={0} suffix="K" />
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">بيع</div>
          <div className="font-mono font-bold text-[#FF1744]">
            <CountUpNumber end={totalSellVolume / 1000} decimals={0} suffix="K" />
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">الاتجاه</div>
          <div 
            className={`font-mono font-bold ${
              netVolume > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
            }`}
          >
            {sentiment}
          </div>
        </div>
      </div>

      {/* Trades List */}
      <div className="p-4 space-y-3">
        {darkPoolTrades.map((trade, idx) => (
          <motion.div
            key={trade.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-3"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {trade.type === 'شراء' ? (
                  <TrendingUp className="w-4 h-4 text-[#00E676]" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-[#FF1744]" />
                )}
                <span 
                  className={`font-bold text-sm ${
                    trade.type === 'شراء' ? 'text-[#00E676]' : 'text-[#FF1744]'
                  }`}
                >
                  {trade.type}
                </span>
              </div>
              <div 
                className={`text-xs font-mono px-2 py-0.5 rounded ${
                  trade.impact === 'عالي'
                    ? 'bg-[#FF1744]/20 text-[#FF1744]'
                    : trade.impact === 'متوسط'
                    ? 'bg-[#F5C518]/20 text-[#F5C518]'
                    : 'bg-zinc-700 text-zinc-400'
                }`}
              >
                {trade.impact}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs mb-2">
              <div>
                <span className="text-zinc-600">الحجم: </span>
                <span className="font-mono text-white">
                  ${(trade.size / 1000).toFixed(0)}K
                </span>
              </div>
              <div>
                <span className="text-zinc-600">السعر: </span>
                <span className="font-mono text-[#F5C518]">
                  ${trade.price.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-600 font-mono">{trade.timestamp}</span>
              <span className="text-[#7C4DFF] font-mono">{trade.institution}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Alert */}
      <div className="p-4 bg-[#7C4DFF]/10 border-t border-[#7C4DFF]/20">
        <div className="flex gap-2">
          <Zap className="w-4 h-4 text-[#7C4DFF] flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-[#7C4DFF] mb-1">
              تنبيه: نشاط مؤسسي مكثف
            </div>
            <p className="text-xs text-[#7C4DFF]/80">
              تم رصد {darkPoolTrades.length} صفقات كبيرة خلال الساعة الأخيرة. الاتجاه العام {sentiment}.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
