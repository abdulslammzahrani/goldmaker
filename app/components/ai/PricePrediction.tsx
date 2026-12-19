import { motion } from 'motion/react';
import { Sparkles, TrendingUp, TrendingDown, Newspaper } from 'lucide-react';
import { useNews } from '../../contexts/NewsContext';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';

export function PricePrediction() {
  const { newsAnalysis } = useNews();
  const { goldPrice, historicalData } = useDataIntegration();

  // Only show predictions if we have real price data
  const currentPrice = goldPrice?.price;

  if (!currentPrice) {
    return (
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 h-px bg-zinc-800" />
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F5C518]" />
            <span className="text-xs font-mono text-zinc-500 tracking-wider">
              التنبؤ بالأسعار
            </span>
          </div>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-zinc-600 opacity-50" />
          <p className="text-zinc-400 mb-2">لا توجد بيانات متاحة</p>
          <p className="text-xs text-zinc-600">يرجى التأكد من توفر بيانات الأسعار</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#F5C518]" />
          <span className="text-xs font-mono text-zinc-500 tracking-wider">
            التنبؤ بالأسعار
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Current Price */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-3"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-zinc-400">السعر الحالي</span>
          <motion.span
            key={Math.floor(currentPrice)}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="font-mono text-2xl font-bold text-[#F5C518]"
          >
            ${currentPrice.toFixed(2)}
          </motion.span>
        </div>
        {newsAnalysis && (
          <div className="flex items-center gap-2 text-xs">
            <Newspaper className="w-3 h-3 text-[#7C4DFF]" />
            <span className="text-zinc-500">
              تحليل {newsAnalysis.sentimentBreakdown.bullish + newsAnalysis.sentimentBreakdown.bearish + newsAnalysis.sentimentBreakdown.neutral} خبر
            </span>
            <span 
              className="font-mono font-bold"
              style={{ 
                color: newsAnalysis.averageSentiment > 50 ? '#00E676' : '#FF1744' 
              }}
            >
              ({newsAnalysis.averageSentiment}% sentiment)
            </span>
          </div>
        )}
      </motion.div>

      {/* Info Message */}
      <div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-4 text-center">
        <p className="text-sm text-zinc-400 mb-2">
          نماذج التنبؤ بالأسعار قيد التطوير
        </p>
        <p className="text-xs text-zinc-600">
          سيتم إضافة نماذج الذكاء الاصطناعي للتنبؤ بالأسعار قريباً
        </p>
      </div>
    </div>
  );
}
