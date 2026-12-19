/**
 * News Stream Engine
 * محرك جلب الأخبار الفوري مع دعم WebSocket و Polling
 */

import { NewsItem } from './NewsAnalysisService';
import { getNewsFromNewsAPI, getNewsFromRSS } from './DataIntegrationService';

export interface NewsSource {
  id: string;
  name: string;
  type: 'websocket' | 'sse' | 'polling' | 'rss';
  url: string;
  priority: number; // 1-10
  enabled: boolean;
  credentials?: {
    apiKey?: string;
    headers?: Record<string, string>;
  };
  pollInterval?: number; // للمصادر polling/rss
}

export interface NewsStreamConfig {
  sources: NewsSource[];
  pollInterval: number; // Default polling interval
  maxQueueSize: number; // Maximum queue size
  priorityThreshold: number; // Threshold for urgent news
  onNewsReceived: (news: NewsItem) => void;
  onError?: (error: Error, source: string) => void;
}

export interface NewsQueue {
  urgent: NewsItem[]; // تأثير > 80% - تحليل فوري
  high: NewsItem[]; // تأثير 60-80% - تحليل خلال 5 ثواني
  normal: NewsItem[]; // تأثير 40-60% - تحليل خلال 30 ثانية
  low: NewsItem[]; // تأثير < 40% - تحليل عند الفراغ
}

/**
 * محرك جلب الأخبار الفوري
 */
export class NewsStreamEngine {
  private config: NewsStreamConfig;
  private queue: NewsQueue = {
    urgent: [],
    high: [],
    normal: [],
    low: [],
  };
  private websockets: Map<string, WebSocket> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private isRunning: boolean = false;

  constructor(config: NewsStreamConfig) {
    this.config = config;
  }

  /**
   * بدء محرك الجلب
   */
  start(): void {
    if (this.isRunning) {
      console.warn('NewsStreamEngine is already running');
      return;
    }

    this.isRunning = true;
    const enabledSources = this.config.sources.filter((source) => source.enabled);
    console.log(`🚀 Starting NewsStreamEngine with ${enabledSources.length} sources...`);
    enabledSources.forEach((source) => {
      console.log(`  ✓ ${source.name} (${source.type}, priority: ${source.priority})`);
    });

    // Initialize all sources
    enabledSources.forEach((source) => {
      this.initializeSource(source);
    });
  }

  /**
   * إيقاف محرك الجلب
   */
  stop(): void {
    this.isRunning = false;

    // Close all WebSocket connections
    this.websockets.forEach((ws, id) => {
      ws.close();
    });
    this.websockets.clear();

    // Clear all intervals
    this.intervals.forEach((interval) => {
      clearInterval(interval);
    });
    this.intervals.clear();

    console.log('🛑 NewsStreamEngine stopped');
  }

  /**
   * تهيئة مصدر أخبار
   */
  private initializeSource(source: NewsSource): void {
    switch (source.type) {
      case 'websocket':
        this.initializeWebSocket(source);
        break;
      case 'sse':
        this.initializeSSE(source);
        break;
      case 'polling':
      case 'rss':
        this.initializePolling(source);
        break;
    }
  }

  /**
   * تهيئة WebSocket
   */
  private initializeWebSocket(source: NewsSource): void {
    try {
      const ws = new WebSocket(source.url);

      ws.onopen = () => {
        console.log(`✅ WebSocket connected: ${source.name}`);
        // Subscribe to news feed if needed
        if (source.credentials?.apiKey) {
          ws.send(
            JSON.stringify({
              action: 'subscribe',
              apiKey: source.credentials.apiKey,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const newsItem = this.parseNewsItem(data, source);
          if (newsItem) {
            this.handleNewsReceived(newsItem);
          }
        } catch (error) {
          console.warn(`Error parsing WebSocket message from ${source.name}:`, error);
        }
      };

      ws.onerror = (error) => {
        console.error(`WebSocket error for ${source.name}:`, error);
        this.config.onError?.(new Error(`WebSocket error: ${source.name}`), source.id);
      };

      ws.onclose = () => {
        console.log(`WebSocket closed: ${source.name}`);
        this.websockets.delete(source.id);

        // Reconnect after 5 seconds
        if (this.isRunning) {
          setTimeout(() => {
            this.initializeWebSocket(source);
          }, 5000);
        }
      };

      this.websockets.set(source.id, ws);
    } catch (error) {
      console.error(`Failed to initialize WebSocket for ${source.name}:`, error);
      this.config.onError?.(error as Error, source.id);
    }
  }

  /**
   * تهيئة Server-Sent Events
   */
  private initializeSSE(source: NewsSource): void {
    try {
      const eventSource = new EventSource(source.url);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const newsItem = this.parseNewsItem(data, source);
          if (newsItem) {
            this.handleNewsReceived(newsItem);
          }
        } catch (error) {
          console.warn(`Error parsing SSE message from ${source.name}:`, error);
        }
      };

      eventSource.onerror = (error) => {
        console.error(`SSE error for ${source.name}:`, error);
        eventSource.close();
        this.config.onError?.(new Error(`SSE error: ${source.name}`), source.id);

        // Reconnect after 5 seconds
        if (this.isRunning) {
          setTimeout(() => {
            this.initializeSSE(source);
          }, 5000);
        }
      };
    } catch (error) {
      console.error(`Failed to initialize SSE for ${source.name}:`, error);
      this.config.onError?.(error as Error, source.id);
    }
  }

  /**
   * تهيئة Polling
   */
  private initializePolling(source: NewsSource): void {
    const pollInterval = source.pollInterval || this.config.pollInterval;

    const poll = async () => {
      try {
        let newsItems: NewsItem[] = [];

        if (source.type === 'rss') {
          const articles = await getNewsFromRSS(source.url);
          newsItems = articles.map((article) => ({
            id: article.id,
            timestamp: article.publishedAt,
            title: article.title,
            titleAr: article.titleAr || article.title,
            source: article.source,
            category: article.category,
            sentiment: article.sentiment || 'neutral',
            impact: article.impact || 'medium',
            summary: article.description,
            summaryAr: article.descriptionAr || article.description,
          }));
        } else {
          // For other polling sources, use NewsAPI
          if (source.credentials?.apiKey) {
            const articles = await getNewsFromNewsAPI(
              ['gold OR "gold price"'],
              'ar,en',
              10
            );
            newsItems = articles.map((article) => ({
              id: article.id,
              timestamp: article.publishedAt,
              title: article.title,
              titleAr: article.titleAr || article.title,
              source: article.source,
              category: article.category,
              sentiment: article.sentiment || 'neutral',
              impact: article.impact || 'medium',
              summary: article.description,
              summaryAr: article.descriptionAr || article.description,
            }));
          }
        }

        // Process new news items
        if (newsItems.length > 0) {
          console.log(`📥 [${source.name}] Fetched ${newsItems.length} news items`);
          newsItems.forEach((item) => {
            this.handleNewsReceived(item);
          });
        }
      } catch (error) {
        // Don't spam console with RSS parser errors (known issue)
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (!errorMessage.includes('removeAllListeners')) {
          console.warn(`Polling error for ${source.name}:`, errorMessage);
        }
        this.config.onError?.(error as Error, source.id);
      }
    };

    // Initial poll
    poll();

    // Set up interval
    const interval = setInterval(poll, pollInterval);
    this.intervals.set(source.id, interval);
  }

  /**
   * تحويل بيانات الخبر إلى NewsItem
   */
  private parseNewsItem(data: any, source: NewsSource): NewsItem | null {
    try {
      return {
        id: data.id || `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: data.publishedAt ? new Date(data.publishedAt) : new Date(),
        title: data.title || data.headline || '',
        titleAr: data.titleAr || data.title || data.headline || '',
        source: data.source || source.name,
        category: this.categorizeNews(data.title || data.headline || ''),
        sentiment: this.estimateSentiment(data.title || data.headline || ''),
        impact: this.estimateImpact(data.title || data.headline || ''),
        summary: data.description || data.summary || '',
        summaryAr: data.descriptionAr || data.description || data.summary || '',
      };
    } catch (error) {
      console.warn('Error parsing news item:', error);
      return null;
    }
  }

  /**
   * تصنيف الخبر
   */
  private categorizeNews(text: string): NewsItem['category'] {
    const lowerText = text.toLowerCase();

    if (lowerText.includes('fed') || lowerText.includes('federal reserve') || lowerText.includes('interest rate')) {
      return 'fed';
    }
    if (lowerText.includes('geopolitical') || lowerText.includes('war') || lowerText.includes('crisis')) {
      return 'geopolitical';
    }
    if (lowerText.includes('usd') || lowerText.includes('dollar')) {
      return 'usd';
    }
    if (lowerText.includes('market') || lowerText.includes('stock')) {
      return 'markets';
    }
    return 'gold';
  }

  /**
   * تقدير المشاعر
   */
  private estimateSentiment(text: string): NewsItem['sentiment'] {
    const lowerText = text.toLowerCase();
    const bullishKeywords = ['rise', 'surge', 'gain', 'up', 'ارتفاع', 'صعود', 'زيادة'];
    const bearishKeywords = ['fall', 'drop', 'decline', 'down', 'انخفاض', 'هبوط', 'تراجع'];

    const bullishCount = bullishKeywords.filter((kw) => lowerText.includes(kw)).length;
    const bearishCount = bearishKeywords.filter((kw) => lowerText.includes(kw)).length;

    if (bullishCount > bearishCount) return 'bullish';
    if (bearishCount > bullishCount) return 'bearish';
    return 'neutral';
  }

  /**
   * تقدير التأثير
   */
  private estimateImpact(text: string): NewsItem['impact'] {
    const lowerText = text.toLowerCase();
    const highImpactKeywords = ['urgent', 'breaking', 'crisis', 'emergency', 'عاجل', 'طارئ', 'أزمة'];

    if (highImpactKeywords.some((kw) => lowerText.includes(kw))) {
      return 'high';
    }
    if (text.length > 100) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * معالجة خبر مستلم
   */
  private handleNewsReceived(news: NewsItem): void {
    // Quick priority estimation (will be refined by analysis engine)
    const priority = this.estimatePriority(news);

    // Add to appropriate queue
    if (priority >= 0.8) {
      this.queue.urgent.push(news);
    } else if (priority >= 0.6) {
      this.queue.high.push(news);
    } else if (priority >= 0.4) {
      this.queue.normal.push(news);
    } else {
      this.queue.low.push(news);
    }

    // Check queue size
    const totalSize = this.queue.urgent.length + this.queue.high.length + this.queue.normal.length + this.queue.low.length;
    if (totalSize > this.config.maxQueueSize) {
      // Remove oldest from low priority
      this.queue.low.shift();
    }

    // Notify callback
    this.config.onNewsReceived(news);
  }

  /**
   * تقدير الأولوية الأولي
   */
  private estimatePriority(news: NewsItem): number {
    let priority = 0.5; // Base priority

    // Category weight
    const categoryWeights: Record<string, number> = {
      fed: 0.9,
      geopolitical: 0.85,
      usd: 0.7,
      gold: 0.6,
      markets: 0.5,
    };
    priority = categoryWeights[news.category] || 0.5;

    // Impact weight
    const impactWeights: Record<string, number> = {
      high: 0.3,
      medium: 0.15,
      low: 0.05,
    };
    priority += impactWeights[news.impact] || 0;

    // Sentiment weight (extreme sentiments are more important)
    if (news.sentiment === 'bullish' || news.sentiment === 'bearish') {
      priority += 0.1;
    }

    return Math.min(1, priority);
  }

  /**
   * الحصول على قائمة الانتظار
   */
  getQueue(): NewsQueue {
    return { ...this.queue };
  }

  /**
   * إزالة خبر من قائمة الانتظار
   */
  removeFromQueue(newsId: string): void {
    this.queue.urgent = this.queue.urgent.filter((n) => n.id !== newsId);
    this.queue.high = this.queue.high.filter((n) => n.id !== newsId);
    this.queue.normal = this.queue.normal.filter((n) => n.id !== newsId);
    this.queue.low = this.queue.low.filter((n) => n.id !== newsId);
  }

  /**
   * الحصول على إحصائيات
   */
  getStats(): {
    totalQueued: number;
    urgent: number;
    high: number;
    normal: number;
    low: number;
    activeSources: number;
  } {
    return {
      totalQueued: this.queue.urgent.length + this.queue.high.length + this.queue.normal.length + this.queue.low.length,
      urgent: this.queue.urgent.length,
      high: this.queue.high.length,
      normal: this.queue.normal.length,
      low: this.queue.low.length,
      activeSources: this.websockets.size + this.intervals.size,
    };
  }
}

/**
 * إنشاء محرك جلب افتراضي
 */
export function createDefaultNewsStreamEngine(
  onNewsReceived: (news: NewsItem) => void,
  onError?: (error: Error, source: string) => void
): NewsStreamEngine {
  const config: NewsStreamConfig = {
    sources: [
      // Gold-specific sources (high priority, fast polling)
      {
        id: 'rss-yahoo-gold',
        name: 'Yahoo Finance Gold',
        type: 'rss',
        url: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F&region=US&lang=en-US',
        priority: 9,
        enabled: true,
        pollInterval: 30000, // 30 seconds
      },
      {
        id: 'rss-yahoo-xauusd',
        name: 'Yahoo Finance XAU/USD',
        type: 'rss',
        url: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=XAUUSD=X&region=US&lang=en-US',
        priority: 9,
        enabled: true,
        pollInterval: 30000, // 30 seconds
      },
      {
        id: 'rss-kitco',
        name: 'Kitco Gold News',
        type: 'rss',
        url: 'https://www.kitco.com/rss/gold.xml',
        priority: 8,
        enabled: true,
        pollInterval: 30000, // 30 seconds
      },
      {
        id: 'rss-investing-gold',
        name: 'Investing.com Gold',
        type: 'rss',
        url: 'https://www.investing.com/rss/news_285.rss',
        priority: 8,
        enabled: true,
        pollInterval: 30000, // 30 seconds
      },
      {
        id: 'rss-fxstreet',
        name: 'FXStreet Gold',
        type: 'rss',
        url: 'https://www.fxstreet.com/rss/news',
        priority: 7,
        enabled: true,
        pollInterval: 45000, // 45 seconds
      },
      {
        id: 'rss-goldprice',
        name: 'Gold Price RSS',
        type: 'rss',
        url: 'https://goldprice.org/rss',
        priority: 7,
        enabled: true,
        pollInterval: 45000, // 45 seconds
      },
      
      // Global financial sources
      {
        id: 'rss-reuters',
        name: 'Reuters Business RSS',
        type: 'rss',
        url: 'https://feeds.reuters.com/reuters/businessNews',
        priority: 8,
        enabled: true,
        pollInterval: 60000, // 1 minute
      },
      {
        id: 'rss-bloomberg',
        name: 'Bloomberg Markets',
        type: 'rss',
        url: 'https://feeds.bloomberg.com/markets/news.rss',
        priority: 7,
        enabled: true,
        pollInterval: 60000, // 1 minute
      },
      {
        id: 'rss-wsj',
        name: 'Wall Street Journal',
        type: 'rss',
        url: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',
        priority: 7,
        enabled: true,
        pollInterval: 60000, // 1 minute
      },
      {
        id: 'rss-seeking-alpha',
        name: 'Seeking Alpha',
        type: 'rss',
        url: 'https://seekingalpha.com/market_currents.xml',
        priority: 6,
        enabled: true,
        pollInterval: 90000, // 1.5 minutes
      },
      
      // Arabic sources
      {
        id: 'rss-alarabiya',
        name: 'العربية Business',
        type: 'rss',
        url: 'https://www.alarabiya.net/rss/business',
        priority: 7,
        enabled: true,
        pollInterval: 60000, // 1 minute
      },
    ],
    pollInterval: 30000, // 30 seconds default
    maxQueueSize: 200, // Increased for more sources
    priorityThreshold: 0.8,
    onNewsReceived,
    onError,
  };

  return new NewsStreamEngine(config);
}

