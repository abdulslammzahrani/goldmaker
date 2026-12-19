import { motion } from 'motion/react';
import { Brain, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNews } from '../../contexts/NewsContext';

interface SentimentSource {
  id: string;
  name: string;
  nameAr: string;
  sentiment: number; // 0-100
  volume: number;
}

export function SentimentAnalysis() {
  const { news, newsAnalysis } = useNews();
  const [overallSentiment, setOverallSentiment] = useState(68);
  const [sources, setSources] = useState<SentimentSource[]>([
    { id: '1', name: 'Twitter', nameAr: 'تويتر', sentiment: 72, volume: 8542 },
    { id: '2', name: 'News', nameAr: 'الأخبار', sentiment: 65, volume: 234 },
    { id: '3', name: 'Reddit', nameAr: 'ريديت', sentiment: 58, volume: 1247 },
    { id: '4', name: 'Institutional', nameAr: 'المؤسسات', sentiment: 81, volume: 45 },
    { id: '5', name: 'Retail', nameAr: 'التجزئة', sentiment: 64, volume: 3921 },
  ]);

  // Update News source with real data
  useEffect(() => {
    if (newsAnalysis) {
      setSources(prev =>
        prev.map(source => {
          if (source.name === 'News') {
            return {
              ...source,
              sentiment: newsAnalysis.averageSentiment,
              volume: news.length,
            };
          }
          return source;
        })
      );
      
      // Update overall sentiment based on news
      setOverallSentiment(newsAnalysis.averageSentiment);
    }
  }, [newsAnalysis, news.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSources(prev =>
        prev.map(source => ({
          ...source,
          sentiment: Math.max(0, Math.min(100, source.sentiment + (Math.random() - 0.5) * 10)),
        }))
      );

      const newOverall = Math.floor(Math.random() * 40) + 50;
      setOverallSentiment(newOverall);
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 60) return '#00E676';
    if (sentiment > 40) return '#F5C518';
    return '#FF1744';
  };

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment > 60) return 'صعودي';
    if (sentiment > 40) return 'محايد';
    return 'هبوطي';
  };

  const getSentimentIcon = (sentiment: number) => {
    if (sentiment > 60) return TrendingUp;
    if (sentiment > 40) return Minus;
    return TrendingDown;
  };

  const bullishPercent = overallSentiment;
  const bearishPercent = 100 - overallSentiment;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-[#7C4DFF]" />
          <span className="text-xs font-mono text-zinc-500 tracking-wider">
            تحليل المشاعر
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Overall Sentiment */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-3"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-400">المعنويات العامة</span>
          <motion.span
            key={overallSentiment}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="font-mono text-2xl font-bold"
            style={{ color: getSentimentColor(overallSentiment) }}
          >
            {overallSentiment}%
          </motion.span>
        </div>

        {/* Sentiment Bar */}
        <div className="flex gap-1 h-2 rounded-full overflow-hidden mb-3">
          <motion.div
            animate={{ width: `${bullishPercent}%` }}
            className="bg-[#00E676]"
          />
          <motion.div
            animate={{ width: `${bearishPercent}%` }}
            className="bg-[#FF1744]"
          />
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#00E676] rounded-full" />
            <span className="text-zinc-400">صعودي {bullishPercent}%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#FF1744] rounded-full" />
            <span className="text-zinc-400">هبوطي {bearishPercent}%</span>
          </div>
        </div>
      </motion.div>

      {/* Sources Breakdown */}
      <div className="space-y-2">
        {sources.map((source, idx) => {
          const Icon = getSentimentIcon(source.sentiment);
          return (
            <motion.div
              key={source.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Icon
                    className="w-5 h-5"
                    style={{ color: getSentimentColor(source.sentiment) }}
                  />
                  <div>
                    <div className="font-bold text-sm text-white">{source.nameAr}</div>
                    <div className="text-xs text-zinc-600 font-mono">
                      {source.volume.toLocaleString()} إشارة
                    </div>
                  </div>
                </div>

                <div className="text-left">
                  <div
                    className="text-xs font-mono font-bold"
                    style={{ color: getSentimentColor(source.sentiment) }}
                  >
                    {source.sentiment.toFixed(0)}%
                  </div>
                  <div className="text-xs text-zinc-600">
                    {getSentimentLabel(source.sentiment)}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${source.sentiment}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: getSentimentColor(source.sentiment) }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
