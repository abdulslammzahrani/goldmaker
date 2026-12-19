import { motion } from 'motion/react';
import { Newspaper, TrendingUp, TrendingDown, AlertCircle, ExternalLink, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNews } from '../../contexts/NewsContext';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { analyzeNewsSentiment, estimatePriceImpact } from '../../services/NewsAnalysisService';

interface NewsItem {
  id: string;
  timestamp: Date;
  title: string;
  titleAr: string;
  source: string;
  category: 'gold' | 'usd' | 'fed' | 'geopolitical' | 'markets';
  sentiment: 'bullish' | 'bearish' | 'neutral';
  impact: 'high' | 'medium' | 'low';
  summary: string;
  summaryAr: string;
}

export function LiveNewsFeed() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { news, getNewsAnalysis, isAnalyzing } = useNews();
  const { refreshNews, isNewsLoading, errors } = useDataIntegration();
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const [newNewsCount, setNewNewsCount] = useState<number>(0);

  // Fetch news immediately when component mounts
  useEffect(() => {
    // Fetch news on mount if no news available
    if (news.length === 0) {
      refreshNews();
    }
  }, []); // Only run on mount

  // Refresh news periodically (force refresh to get new news)
  useEffect(() => {
    const interval = setInterval(() => {
      refreshNews(); // This will force refresh by default
    }, 60000); // Every 1 minute (reduced from 5 minutes for faster updates)

    return () => clearInterval(interval);
  }, [refreshNews]);

  // Use news from NewsContext (automatically synced from DataIntegrationContext)
  // Sort by date: newest first, then by impact (high impact first)
  const displayNews = [...news].sort((a, b) => {
    // First sort by date (newest first)
    const dateDiff = b.timestamp.getTime() - a.timestamp.getTime();
    if (Math.abs(dateDiff) > 60000) { // If more than 1 minute difference, prioritize date
      return dateDiff;
    }
    // If dates are close, prioritize high impact news
    const impactOrder = { high: 3, medium: 2, low: 1 };
    return impactOrder[b.impact] - impactOrder[a.impact];
  });

  // Track new news and update time
  useEffect(() => {
    if (news.length > 0) {
      const newCount = news.filter((item) => isNewNews(item.timestamp)).length;
      setNewNewsCount(newCount);
      setLastUpdateTime(new Date());
    }
  }, [news]);

  // Format last update time
  const getLastUpdateText = () => {
    const diff = Math.floor((Date.now() - lastUpdateTime.getTime()) / 1000);
    if (diff < 60) return `منذ ${diff} ثانية`;
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    const hours = Math.floor(minutes / 60);
    return `منذ ${hours} ساعة`;
  };

  const categories = [
    { value: 'all', label: 'الكل', color: '#7C4DFF' },
    { value: 'gold', label: 'الذهب', color: '#F5C518' },
    { value: 'usd', label: 'الدولار', color: '#00E676' },
    { value: 'fed', label: 'الفيدرالي', color: '#FF9800' },
    { value: 'geopolitical', label: 'جيوسياسي', color: '#FF1744' },
    { value: 'markets', label: 'الأسواق', color: '#00BCD4' },
  ];

  const getSentimentIcon = (sentiment: string) => {
    if (sentiment === 'bullish') return TrendingUp;
    if (sentiment === 'bearish') return TrendingDown;
    return AlertCircle;
  };

  const getSentimentColor = (sentiment: string) => {
    if (sentiment === 'bullish') return '#00E676';
    if (sentiment === 'bearish') return '#FF1744';
    return '#F5C518';
  };

  const getSentimentLabel = (sentiment: string) => {
    if (sentiment === 'bullish') return 'إيجابي';
    if (sentiment === 'bearish') return 'سلبي';
    return 'محايد';
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));

    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `منذ ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `منذ ${days} يوم`;
  };

  // Check if news is new (within last 5 minutes)
  const isNewNews = (date: Date): boolean => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    return minutes <= 5;
  };

  // Filter by category and ensure sorting (newest first, then high impact)
  const filteredNews = (selectedCategory === 'all' 
    ? displayNews 
    : displayNews.filter(item => item.category === selectedCategory)
  ).sort((a, b) => {
    // First sort by date (newest first)
    const dateDiff = b.timestamp.getTime() - a.timestamp.getTime();
    if (Math.abs(dateDiff) > 60000) { // If more than 1 minute difference, prioritize date
      return dateDiff;
    }
    // If dates are close, prioritize high impact news
    const impactOrder = { high: 3, medium: 2, low: 1 };
    return impactOrder[b.impact] - impactOrder[a.impact];
  });


  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-[#00E676]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            الأخبار الحية
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Category Filters */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2 overflow-x-auto">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                selectedCategory === category.value
                  ? 'text-white'
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
              }`}
              style={{
                backgroundColor: selectedCategory === category.value ? category.color : undefined,
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Connection Status Indicator */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isNewsLoading || isAnalyzing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <RefreshCw className="w-4 h-4 text-zinc-500" />
              </motion.div>
            ) : displayNews.length > 0 ? (
              <>
                {displayNews[0]?.source === 'Mock Data' ? (
                  <>
                    <motion.div
                      className="w-2 h-2 rounded-full bg-yellow-500"
                      animate={{
                        opacity: [1, 0.5, 1],
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    <WifiOff className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-bold text-yellow-500">بيانات وهمية</span>
                  </>
                ) : (
                  <>
                    <motion.div
                      className="w-2 h-2 rounded-full bg-[#00E676]"
                      animate={{
                        opacity: [1, 0.3, 1],
                        scale: [1, 1.2, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    <Wifi className="w-4 h-4 text-[#00E676]" />
                    <span className="text-sm font-bold text-[#00E676]">بث مباشر</span>
                  </>
                )}
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-zinc-500" />
                <span className="text-sm text-zinc-500">لا توجد أخبار</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {errors.news && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 text-xs text-red-400"
              >
                <AlertCircle className="w-3 h-3" />
                <span>خطأ في الاتصال</span>
              </motion.div>
            )}
            <div className="flex items-center gap-3">
              {newNewsCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#00E676]/20 text-[#00E676] text-xs font-mono"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
                  {newNewsCount} جديد
                </motion.div>
              )}
              <button
                onClick={() => refreshNews()}
                disabled={isNewsLoading}
                className="p-1.5 hover:bg-zinc-800 rounded transition-colors disabled:opacity-50"
                title="تحديث الأخبار"
              >
                <RefreshCw className={`w-4 h-4 text-zinc-400 ${isNewsLoading ? 'animate-spin' : ''}`} />
              </button>
              <span className="text-xs text-zinc-600 font-mono">
                {filteredNews.length} خبر
              </span>
              <span className="text-xs text-zinc-500 font-mono" title={lastUpdateTime.toLocaleString('ar-SA')}>
                {getLastUpdateText()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* News Feed */}
      <div className="space-y-3">
        {filteredNews.map((item, idx) => {
          const SentimentIcon = getSentimentIcon(item.sentiment);
          const sentimentColor = getSentimentColor(item.sentiment);
          const analysis = getNewsAnalysis(item.id);
          const priceImpact = analysis ? estimatePriceImpact(item, 2068.45) : null;
          const isNew = isNewNews(item.timestamp);

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ 
                opacity: 1, 
                y: 0,
                borderColor: isNew ? ['#00E676', '#00E67640', '#00E676'] : undefined,
              }}
              transition={{ 
                delay: idx * 0.1,
                borderColor: {
                  duration: 2,
                  repeat: isNew ? Infinity : 0,
                  repeatType: 'reverse',
                },
              }}
              className={`bg-zinc-900/50 backdrop-blur-md border rounded-lg p-4 hover:border-zinc-700 transition-all ${
                isNew ? 'border-[#00E676] shadow-[0_0_20px_rgba(0,230,118,0.2)]' : 
                item.impact === 'high' ? 'border-[#FF1744] shadow-[0_0_15px_rgba(255,23,68,0.15)]' : 
                'border-zinc-800'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${sentimentColor}15` }}
                  >
                    <SentimentIcon className="w-4 h-4" style={{ color: sentimentColor }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${sentimentColor}15`,
                        color: sentimentColor,
                      }}
                    >
                      {getSentimentLabel(item.sentiment)}
                    </span>
                    {item.impact === 'high' && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatType: 'reverse',
                        }}
                        className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FF1744]/20 text-[#FF1744] border border-[#FF1744]/40 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3" />
                        تأثير عالي
                      </motion.span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    {isNew && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          repeatType: 'reverse',
                        }}
                        className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/30"
                      >
                        جديد
                      </motion.span>
                    )}
                    <span className="text-xs text-zinc-600 font-mono">{getTimeAgo(item.timestamp)}</span>
                  </div>
                  <div className="text-xs text-zinc-600">{item.source}</div>
                </div>
              </div>

              {/* Title */}
              <div className="flex items-start gap-2 mb-1">
                {item.impact === 'high' && (
                  <motion.div
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                    }}
                    className="mt-1"
                  >
                    <AlertCircle className="w-4 h-4 text-[#FF1744]" />
                  </motion.div>
                )}
                <div className="flex-1">
                  <h3 className={`font-bold text-base mb-1 ${item.impact === 'high' ? 'text-[#FF1744]' : ''}`}>
                    {item.titleAr}
                  </h3>
                  <p className="text-xs text-zinc-600 font-mono mb-2">{item.title}</p>
                </div>
              </div>

              {/* Summary */}
              <p className="text-sm text-zinc-400 mb-3">{item.summaryAr}</p>

              {/* AI Analysis Results */}
              {analysis && (
                <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-3 mb-3">
                  <div className="text-xs font-mono text-zinc-500 mb-2">تحليل AI</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-zinc-500">المشاعر: </span>
                      <span className="font-bold" style={{ color: sentimentColor }}>
                        {analysis.sentimentScore}%
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">التأثير: </span>
                      <span className="font-bold text-[#F5C518]">
                        {analysis.impactScore}%
                      </span>
                    </div>
                    {priceImpact && (
                      <>
                        <div>
                          <span className="text-zinc-500">التأثير السعري: </span>
                          <span 
                            className="font-bold font-mono"
                            style={{ 
                              color: priceImpact.priceChange > 0 ? '#00E676' : '#FF1744' 
                            }}
                          >
                            {priceImpact.priceChange > 0 ? '+' : ''}${priceImpact.priceChange}
                            ({priceImpact.priceChangePercent > 0 ? '+' : ''}{priceImpact.priceChangePercent.toFixed(2)}%)
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">الوقت المتوقع: </span>
                          <span className="font-bold text-zinc-400">
                            {priceImpact.timeFrame}
                          </span>
                        </div>
                      </>
                    )}
                    <div>
                      <span className="text-zinc-500">الثقة: </span>
                      <span className="font-bold text-[#7C4DFF]">
                        {analysis.confidence}%
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: categories.find(c => c.value === item.category)?.color + '15',
                      color: categories.find(c => c.value === item.category)?.color,
                    }}
                  >
                    {categories.find(c => c.value === item.category)?.label}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded ${
                      item.impact === 'high'
                        ? 'bg-[#FF1744]/15 text-[#FF1744]'
                        : item.impact === 'medium'
                        ? 'bg-[#F5C518]/15 text-[#F5C518]'
                        : 'bg-[#00E676]/15 text-[#00E676]'
                    }`}
                  >
                    تأثير {item.impact === 'high' ? 'مرتفع' : item.impact === 'medium' ? 'متوسط' : 'منخفض'}
                  </span>
                </div>
                <button className="text-xs text-zinc-600 hover:text-[#7C4DFF] transition-colors flex items-center gap-1">
                  <span>المزيد</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* No Results */}
      {filteredNews.length === 0 && (
        <div className="text-center py-12 text-zinc-600">
          <Newspaper className="w-12 h-12 mx-auto mb-2 opacity-50" />
          {isNewsLoading ? (
            <>
              <p className="text-sm mb-2">جاري تحميل الأخبار...</p>
              <p className="text-xs text-zinc-500">يرجى الانتظار</p>
            </>
          ) : errors.news ? (
            <>
              <p className="text-sm text-red-400 mb-2">خطأ في تحميل الأخبار</p>
              <p className="text-xs text-zinc-500 mb-3">
                {errors.news}
              </p>
              <button
                onClick={() => refreshNews()}
                className="px-4 py-2 bg-[#7C4DFF]/20 text-[#7C4DFF] rounded-lg hover:bg-[#7C4DFF]/30 transition-colors text-sm font-mono"
              >
                إعادة المحاولة
              </button>
            </>
          ) : displayNews.length === 0 ? (
            <>
              <p className="text-sm mb-2">لا توجد أخبار متاحة حالياً</p>
              <p className="text-xs text-zinc-500 mb-3">
                جاري محاولة الاتصال بمصادر الأخبار...
              </p>
              <button
                onClick={() => refreshNews()}
                className="px-4 py-2 bg-[#7C4DFF]/20 text-[#7C4DFF] rounded-lg hover:bg-[#7C4DFF]/30 transition-colors text-sm font-mono"
              >
                تحديث
              </button>
            </>
          ) : (
            <p className="text-sm">لا توجد أخبار في هذه الفئة</p>
          )}
        </div>
      )}

      {/* Mock Data Warning */}
      {displayNews.length > 0 && (displayNews[0]?.source === 'Mock Data' || displayNews[0]?.source?.includes('Mock Data')) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mb-4"
        >
          <div className="flex items-start gap-2 text-yellow-400">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-mono mb-1">
                البيانات المعروضة وهمية - جاري محاولة الاتصال بمصادر حقيقية
              </p>
              <p className="text-xs text-yellow-500/70 font-mono">
                💡 للحصول على أخبار حقيقية: أضف VITE_NEWSAPI_KEY في ملف .env
                <br />
                مجاني: https://newsapi.org/register (100 requests/day)
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
