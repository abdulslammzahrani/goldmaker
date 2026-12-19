import { motion } from 'motion/react';
import { Newspaper, TrendingUp, TrendingDown, AlertCircle, ExternalLink, Wifi, WifiOff, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useNews } from '../contexts/NewsContext';
import { useDataIntegration } from '../contexts/DataIntegrationContext';
import { analyzeNewsSentiment, estimatePriceImpact } from '../services/NewsAnalysisService';
import { useDataIntegration as useDataIntegrationForPrice } from '../contexts/DataIntegrationContext';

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
  url?: string;
}

const NEWS_PER_PAGE = 10;

export function NewsScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { news, getNewsAnalysis, isAnalyzing } = useNews();
  const { refreshNews, isNewsLoading, errors } = useDataIntegration();
  const { goldPrice } = useDataIntegrationForPrice();
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());
  const [newNewsCount, setNewNewsCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Fetch news immediately when component mounts
  useEffect(() => {
    if (news.length === 0) {
      refreshNews();
    }
  }, []);

  // Refresh news periodically
  useEffect(() => {
    const interval = setInterval(() => {
      refreshNews();
    }, 60000); // Every 1 minute

    return () => clearInterval(interval);
  }, [refreshNews]);

  // Sort news: newest first, then by impact (high impact first)
  const displayNews = useMemo(() => {
    return [...news].sort((a, b) => {
      const dateDiff = b.timestamp.getTime() - a.timestamp.getTime();
      if (Math.abs(dateDiff) > 60000) {
        return dateDiff;
      }
      const impactOrder = { high: 3, medium: 2, low: 1 };
      return impactOrder[b.impact] - impactOrder[a.impact];
    });
  }, [news]);

  // Filter by category
  const filteredNews = useMemo(() => {
    const filtered = selectedCategory === 'all' 
      ? displayNews 
      : displayNews.filter(item => item.category === selectedCategory);
    
    // Sort again after filtering
    return filtered.sort((a, b) => {
      const dateDiff = b.timestamp.getTime() - a.timestamp.getTime();
      if (Math.abs(dateDiff) > 60000) {
        return dateDiff;
      }
      const impactOrder = { high: 3, medium: 2, low: 1 };
      return impactOrder[b.impact] - impactOrder[a.impact];
    });
  }, [displayNews, selectedCategory]);

  // Pagination
  const totalPages = Math.ceil(filteredNews.length / NEWS_PER_PAGE);
  const startIndex = (currentPage - 1) * NEWS_PER_PAGE;
  const endIndex = startIndex + NEWS_PER_PAGE;
  const paginatedNews = filteredNews.slice(startIndex, endIndex);

  // Reset to page 1 when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);

  // Track new news and update time
  useEffect(() => {
    if (news.length > 0) {
      const newCount = news.filter((item) => isNewNews(item.timestamp)).length;
      setNewNewsCount(newCount);
      setLastUpdateTime(new Date());
    }
  }, [news]);

  const isNewNews = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    return minutes <= 5;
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

  const currentPrice = goldPrice?.price || null;

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00E676] to-[#00E676]/60 rounded-lg flex items-center justify-center">
              <Newspaper className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">الأخبار الحية</h1>
              <p className="text-sm text-zinc-500 font-mono">Live News Feed</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Category Filters */}
      <div className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-4 py-2 rounded-lg text-sm font-mono whitespace-nowrap transition-all ${
                selectedCategory === category.value
                  ? 'bg-zinc-800 text-white'
                  : 'bg-zinc-900/50 text-zinc-400 hover:bg-zinc-800/50'
              }`}
              style={{
                border: selectedCategory === category.value ? `1px solid ${category.color}` : '1px solid transparent',
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Connection Status */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mx-4 mt-4 mb-4">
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
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-zinc-500" />
                <span className="text-sm text-zinc-500">لا توجد أخبار</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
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
            <button
              onClick={() => refreshNews()}
              disabled={isNewsLoading}
              className="p-1.5 hover:bg-zinc-800 rounded transition-colors disabled:opacity-50"
              title="تحديث الأخبار"
            >
              <RefreshCw className={`w-4 h-4 text-zinc-400 ${isNewsLoading ? 'animate-spin' : ''}`} />
            </button>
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
            <span className="text-xs text-zinc-600 font-mono">
              {filteredNews.length} خبر
            </span>
            <span className="text-xs text-zinc-500 font-mono" title={lastUpdateTime.toLocaleString('ar-SA')}>
              {getLastUpdateText()}
            </span>
          </div>
        </div>
      </div>

      {/* News Feed */}
      <div className="space-y-3 px-4">
        {paginatedNews.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">لا توجد أخبار متاحة</p>
            <p className="text-xs text-zinc-600 mt-2">يرجى المحاولة لاحقاً</p>
          </div>
        ) : (
          paginatedNews.map((item, idx) => {
            const SentimentIcon = getSentimentIcon(item.sentiment);
            const sentimentColor = getSentimentColor(item.sentiment);
            const analysis = getNewsAnalysis(item.id);
            const priceImpactData = analysis && currentPrice ? estimatePriceImpact(item, currentPrice) : null;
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
                  delay: idx * 0.05,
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
                      {item.titleAr || item.title}
                    </h3>
                    {item.titleAr && item.titleAr !== item.title && (
                      <p className="text-xs text-zinc-600 font-mono mb-2 opacity-60">{item.title}</p>
                    )}
                  </div>
                </div>

                {/* Summary */}
                <p className="text-sm text-zinc-400 mb-3">
                  {item.summaryAr || item.summary}
                </p>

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
                      {priceImpactData && (
                        <>
                          <div>
                            <span className="text-zinc-500">تأثير السعر: </span>
                            <span className={`font-bold ${priceImpactData.priceChange > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'}`}>
                              {priceImpactData.priceChange > 0 ? '+' : ''}${priceImpactData.priceChange.toFixed(2)}
                            </span>
                          </div>
                          <div>
                            <span className="text-zinc-500">الوقت المتوقع: </span>
                            <span className="font-bold text-zinc-400">
                              {analysis.timeToImpact} دقيقة
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                  <div className="flex items-center gap-2 text-xs text-zinc-600">
                    <span className="font-mono">{item.category}</span>
                  </div>
                  {item.url && item.url !== '#' && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-[#7C4DFF] hover:text-[#7C4DFF]/80 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>قراءة المزيد</span>
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 px-4 pb-6">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-zinc-400" />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (currentPage <= 4) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = currentPage - 3 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-all ${
                      currentPage === pageNum
                        ? 'bg-[#7C4DFF] text-white'
                        : 'bg-zinc-900/50 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-zinc-400" />
            </button>
          </div>
          
          <div className="text-center mt-3 text-xs text-zinc-500 font-mono">
            صفحة {currentPage} من {totalPages} ({filteredNews.length} خبر)
          </div>
        </div>
      )}
    </div>
  );
}

