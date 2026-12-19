import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Activity, Clock, Target } from 'lucide-react';
import { useNews } from '../../contexts/NewsContext';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { estimatePriceImpact } from '../../services/NewsAnalysisService';

export function NewsImpactAnalysis() {
  const { news, newsAnalysis, getNewsAnalysis } = useNews();
  const { goldPrice } = useDataIntegration();
  const currentPrice = goldPrice?.price || 2068.45;

  // Get high impact news
  const highImpactNews = news.filter(item => {
    const analysis = getNewsAnalysis(item.id);
    return analysis && analysis.impactScore > 70;
  });

  // Calculate correlation
  const correlation = newsAnalysis 
    ? newsAnalysis.averageSentiment > 50 
      ? 'إيجابي قوي' 
      : newsAnalysis.averageSentiment < 40
      ? 'سلبي قوي'
      : 'محايد'
    : 'غير متاح';

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#F5C518]" />
          <span className="text-xs font-mono text-zinc-500 tracking-wider">
            تحليل تأثير الأخبار
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3"
        >
          <div className="text-xs text-zinc-500 mb-1">إجمالي التأثير</div>
          <div className="font-mono text-lg font-bold text-white">
            {newsAnalysis ? (
              <span style={{ 
                color: newsAnalysis.totalImpact > 0 ? '#00E676' : '#FF1744' 
              }}>
                {newsAnalysis.totalImpact > 0 ? '+' : ''}${newsAnalysis.totalImpact.toFixed(2)}
              </span>
            ) : (
              <span className="text-zinc-600">--</span>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3"
        >
          <div className="text-xs text-zinc-500 mb-1">الأخبار عالية التأثير</div>
          <div className="font-mono text-lg font-bold text-[#FF1744]">
            {highImpactNews.length}
          </div>
        </motion.div>
      </div>

      {/* Correlation */}
      {newsAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-zinc-400">الارتباط مع السعر</span>
            <span 
              className="text-sm font-bold"
              style={{ 
                color: newsAnalysis.averageSentiment > 50 ? '#00E676' : '#FF1744' 
              }}
            >
              {correlation}
            </span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${newsAnalysis.averageSentiment}%` }}
              transition={{ duration: 1 }}
              className="h-full rounded-full"
              style={{ 
                backgroundColor: newsAnalysis.averageSentiment > 50 ? '#00E676' : '#FF1744' 
              }}
            />
          </div>
        </motion.div>
      )}

      {/* High Impact News */}
      <div className="space-y-2">
        <div className="text-xs font-mono text-zinc-500 mb-2">الأخبار عالية التأثير</div>
        {highImpactNews.slice(0, 5).map((item, idx) => {
          const analysis = getNewsAnalysis(item.id);
          const impact = analysis ? estimatePriceImpact(item, currentPrice) : null;
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-3"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-white mb-1">{item.titleAr}</h4>
                  <p className="text-xs text-zinc-500">{item.source}</p>
                </div>
                {impact && (
                  <div className="text-left">
                    <div 
                      className="font-mono text-sm font-bold"
                      style={{ 
                        color: impact.priceChange > 0 ? '#00E676' : '#FF1744' 
                      }}
                    >
                      {impact.priceChange > 0 ? '+' : ''}${impact.priceChange}
                    </div>
                    <div className="text-xs text-zinc-600">{impact.timeFrame}</div>
                  </div>
                )}
              </div>

              {analysis && (
                <div className="flex items-center gap-4 mt-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Target className="w-3 h-3 text-[#F5C518]" />
                    <span className="text-zinc-500">تأثير: </span>
                    <span className="font-bold text-[#F5C518]">{analysis.impactScore}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-500" />
                    <span className="text-zinc-500">متوقع خلال: </span>
                    <span className="font-bold text-zinc-400">{analysis.timeToImpact} دقيقة</span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}

        {highImpactNews.length === 0 && (
          <div className="text-center py-8 text-zinc-600 text-sm">
            لا توجد أخبار عالية التأثير حالياً
          </div>
        )}
      </div>
    </div>
  );
}

