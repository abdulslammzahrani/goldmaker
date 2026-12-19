import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useRef,
  useCallback,
} from "react";
import {
  GoldPriceData,
  NewsArticle,
  HistoricalPriceData,
  EconomicData,
  SentimentData,
  UnifiedMarketData,
  CandleData,
  fetchAllMarketData,
  getGoldPriceCached,
  getNewsCached,
  getHistoricalData,
  getFedFundsRate,
  getInflationData,
  getTwitterSentiment,
  createBinanceWebSocket,
  createBinanceKlineWebSocket,
  historicalToCandleData,
} from "../services/DataIntegrationService";
import { createDefaultNewsStreamEngine, NewsStreamEngine } from "../services/NewsStreamEngine";
import { NewsItem } from "../services/NewsAnalysisService";

// Import NewsContext for auto-sync
let newsContextSetter: ((news: any[]) => void) | null = null;

/**
 * Function to register NewsContext setter for auto-sync
 * This allows DataIntegrationContext to automatically update NewsContext
 */
export function registerNewsContextSetter(setter: (news: any[]) => void) {
  newsContextSetter = setter;
}

interface DataIntegrationContextType {
  // Current data
  goldPrice: GoldPriceData | null;
  news: NewsArticle[];
  historicalData: HistoricalPriceData[];
  candleData: CandleData[];
  fedRate: EconomicData | null;
  inflation: EconomicData | null;
  twitterSentiment: SentimentData | null;

  // Loading states
  isLoading: boolean;
  isGoldPriceLoading: boolean;
  isNewsLoading: boolean;
  isHistoricalDataLoading: boolean;
  isCandleDataLoading: boolean;

  // Error states
  errors: {
    goldPrice?: string;
    news?: string;
    historicalData?: string;
    candleData?: string;
    economic?: string;
    sentiment?: string;
  };

  // Actions
  refreshGoldPrice: () => Promise<void>;
  refreshNews: () => Promise<void>;
  refreshCandleData: (
    interval?: "1min" | "5min" | "15min" | "30min" | "60min" | "daily"
  ) => Promise<void>;
  refreshAll: () => Promise<void>;

  // WebSocket connection
  wsConnection: WebSocket | null;
  klineWsConnection: WebSocket | null;
  isWebSocketConnected: boolean;
  isKlineWsConnected: boolean;

  // Timeframe
  candleTimeframe: "1m" | "5m" | "15m" | "1h" | "4h" | "1d";
  setCandleTimeframe: (
    timeframe: "1m" | "5m" | "15m" | "1h" | "4h" | "1d"
  ) => void;
}

const DataIntegrationContext = createContext<
  DataIntegrationContextType | undefined
>(undefined);

export function DataIntegrationProvider({ children }: { children: ReactNode }) {
  const [goldPrice, setGoldPrice] = useState<GoldPriceData | null>(null);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [historicalData, setHistoricalData] = useState<HistoricalPriceData[]>(
    []
  );
  const [candleData, setCandleData] = useState<CandleData[]>([]);
  const [fedRate, setFedRate] = useState<EconomicData | null>(null);
  const [inflation, setInflation] = useState<EconomicData | null>(null);
  const [twitterSentiment, setTwitterSentiment] =
    useState<SentimentData | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoldPriceLoading, setIsGoldPriceLoading] = useState(false);
  const [isNewsLoading, setIsNewsLoading] = useState(false);
  const [isHistoricalDataLoading, setIsHistoricalDataLoading] = useState(false);
  const [isCandleDataLoading, setIsCandleDataLoading] = useState(false);

  const [errors, setErrors] = useState<DataIntegrationContextType["errors"]>(
    {}
  );
  const [wsConnection, setWsConnection] = useState<WebSocket | null>(null);
  const [klineWsConnection, setKlineWsConnection] = useState<WebSocket | null>(
    null
  );
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
  const [isKlineWsConnected, setIsKlineWsConnected] = useState(false);
  const [candleTimeframe, setCandleTimeframe] = useState<
    "1m" | "5m" | "15m" | "1h" | "4h" | "1d"
  >("1m");

  const candleDataMapRef = useRef<Map<number, CandleData>>(new Map());
  
  // Price smoothing - منع القفزات المفاجئة
  const priceHistoryRef = useRef<number[]>([]);
  const MAX_HISTORY = 5; // آخر 5 أسعار
  const MAX_PRICE_CHANGE_PERCENT = 2; // أقصى تغيير مسموح: 2%

  // Smooth price function - يحسب متوسط متحرك
  const smoothPrice = (newPrice: number, oldPrice: number | null): number => {
    if (!oldPrice) {
      return newPrice; // أول سعر
    }

    // التحقق من التغيير الكبير المفاجئ
    const changePercent = Math.abs((newPrice - oldPrice) / oldPrice) * 100;
    
    if (changePercent > MAX_PRICE_CHANGE_PERCENT) {
      // تغيير كبير - استخدم متوسط بين القديم والجديد
      console.warn(`⚠️ تغيير كبير في السعر: ${changePercent.toFixed(2)}% - استخدام smoothing`);
      return oldPrice * 0.7 + newPrice * 0.3; // 70% قديم + 30% جديد
    }

    // إضافة للسجل
    priceHistoryRef.current.push(newPrice);
    if (priceHistoryRef.current.length > MAX_HISTORY) {
      priceHistoryRef.current.shift();
    }

    // حساب المتوسط المتحرك
    const average = priceHistoryRef.current.reduce((sum, p) => sum + p, 0) / priceHistoryRef.current.length;
    
    // استخدام وزن أكبر للسعر الجديد (60%) والمتوسط (40%)
    return average * 0.4 + newPrice * 0.6;
  };

  // Initialize WebSocket connection for real-time gold price with auto-reconnect
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout | null = null;
    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;
    const reconnectDelay = 3000; // 3 seconds

    const connectWebSocket = () => {
      try {
        ws = createBinanceWebSocket((priceData) => {
          try {
            // تطبيق smoothing على السعر
            setGoldPrice(prev => {
              const smoothedPrice = smoothPrice(priceData.price, prev?.price || null);
              return {
                ...priceData,
                price: smoothedPrice,
              };
            });
            setIsWebSocketConnected(true);
            reconnectAttempts = 0; // Reset on successful update
          } catch (error) {
            console.error('Error updating gold price from WebSocket:', error);
          }
        });

        if (ws) {
          setWsConnection(ws);
          ws.onopen = () => {
            try {
              setIsWebSocketConnected(true);
              reconnectAttempts = 0; // Reset on successful connection
            } catch (error) {
              console.error('Error in WebSocket onopen:', error);
            }
          };
          ws.onclose = () => {
            try {
              setIsWebSocketConnected(false);
              
              // Auto-reconnect if not manually closed
              if (reconnectAttempts < maxReconnectAttempts) {
                reconnectAttempts++;
                reconnectTimeout = setTimeout(() => {
                  console.log(`Reconnecting WebSocket (attempt ${reconnectAttempts})...`);
                  connectWebSocket();
                }, reconnectDelay * reconnectAttempts); // Exponential backoff
              } else {
                console.warn('Max WebSocket reconnect attempts reached. Falling back to REST API polling.');
              }
            } catch (error) {
              console.error('Error in WebSocket onclose:', error);
            }
          };
          ws.onerror = (error) => {
            try {
              console.error('WebSocket error:', error);
              setIsWebSocketConnected(false);
            } catch (err) {
              console.error('Error handling WebSocket error:', err);
            }
          };
        }
      } catch (error) {
        console.error('Error creating WebSocket connection:', error);
        setIsWebSocketConnected(false);
      }
    };

    // Initial connection
    connectWebSocket();

    return () => {
      try {
        if (reconnectTimeout) {
          clearTimeout(reconnectTimeout);
        }
        if (ws) {
          ws.close();
        }
      } catch (error) {
        console.error('Error closing WebSocket:', error);
      }
    };
  }, []);

  // Polling دوري كل 5 ثوانٍ للتأكد من أن السعر محدث دائماً (أسرع)
  // يعمل فقط إذا كان WebSocket غير متصل (fallback)
  useEffect(() => {
    const pollInterval = setInterval(async () => {
      // إذا كان WebSocket متصل، لا نستخدم REST API (تجنب التضارب)
      if (isWebSocketConnected) {
        return;
      }

      try {
        // استخدم getGoldPrice مباشرة (بدون cache) للحصول على أحدث سعر
        const latestPrice = await getGoldPriceCached();
        
        if (latestPrice) {
          // تطبيق smoothing على السعر
          setGoldPrice(prev => {
            const smoothedPrice = smoothPrice(latestPrice.price, prev?.price || null);
            return {
              ...latestPrice,
              price: smoothedPrice,
            };
          });
        }
      } catch (error) {
        // Silent error - لا نريد إزعاج المستخدم
      }
    }, 5000); // كل 5 ثوانٍ (أسرع)

    return () => clearInterval(pollInterval);
  }, [isWebSocketConnected]);

  // Initialize WebSocket connection for real-time candle data
  useEffect(() => {
    let ws: WebSocket | null = null;

    try {
      // Close existing connection if any
      if (klineWsConnection) {
        try {
          klineWsConnection.close();
        } catch (error) {
          console.error('Error closing existing kline WebSocket:', error);
        }
        setKlineWsConnection(null);
      }

      ws = createBinanceKlineWebSocket(candleTimeframe, (candle) => {
        try {
          setIsKlineWsConnected(true);

          // Update or add candle to map - IMMEDIATE UPDATE
          const key = candle.fullDate || new Date(candle.time).getTime();

          // If candle is closed (!isRecent), update existing or add new
          if (!candle.isRecent) {
            candleDataMapRef.current.set(key, candle);
          } else {
            // If still open, update the last candle or add as new
            const existingCandle = candleDataMapRef.current.get(key);
            if (existingCandle) {
              // Merge existing candle with new data for real-time updates
              candleDataMapRef.current.set(key, { ...existingCandle, ...candle });
            } else {
              candleDataMapRef.current.set(key, candle);
            }
          }

          // Convert map to array and sort - IMMEDIATE UPDATE
          const updatedCandles = Array.from(candleDataMapRef.current.values()).sort(
            (a, b) => {
              const timeA = a.fullDate || new Date(a.time).getTime();
              const timeB = b.fullDate || new Date(b.time).getTime();
              return timeA - timeB;
            }
          );

          // Update state immediately - triggers re-render
          setCandleData(updatedCandles);
          
          // Also update goldPrice immediately from the latest candle for real-time price display
          // Calculate 24h change if we have enough data
          if (updatedCandles.length > 0) {
            const latestCandle = updatedCandles[updatedCandles.length - 1];
            const currentPrice = latestCandle.close;
            
            // Calculate 24 hours ago timestamp
            const now = Date.now();
            const twentyFourHoursAgo = now - (24 * 60 * 60 * 1000);
            
            // Find price from 24 hours ago (or first available candle if less than 24h)
            const price24hAgo = updatedCandles.find(candle => {
              const candleTime = candle.fullDate || new Date(candle.time).getTime();
              return candleTime >= twentyFourHoursAgo;
            })?.close || updatedCandles[0]?.close;
            
            // Calculate change and percentage change
            const change24h = price24hAgo ? (currentPrice - price24hAgo) : 0;
            const changePercent24h = price24hAgo && price24hAgo !== 0 
              ? ((change24h / price24hAgo) * 100) 
              : 0;
            
            // تحديث goldPrice مع تطبيق smoothing (من DataIntegrationContext)
            setGoldPrice(prev => {
              if (!prev) {
                return {
                  price: currentPrice,
                  currency: "USD",
                  timestamp: new Date(),
                  change24h,
                  changePercent24h,
                  source: "Binance Futures",
                };
              }
              
              // تطبيق smoothing بسيط (70% قديم + 30% جديد) لمنع القفزات
              const smoothedPrice = prev.price * 0.7 + currentPrice * 0.3;
              
              return {
                price: smoothedPrice,
                currency: "USD",
                timestamp: new Date(),
                change24h: change24h * 0.7 + (prev.change24h || 0) * 0.3,
                changePercent24h: changePercent24h * 0.7 + (prev.changePercent24h || 0) * 0.3,
                source: "Binance Futures",
              };
            });
          }
        } catch (error) {
          console.error('Error processing candle data from WebSocket:', error);
        }
      });

      if (ws) {
        setKlineWsConnection(ws);
        ws.onopen = () => {
          try {
            setIsKlineWsConnected(true);
          } catch (error) {
            console.error('Error in kline WebSocket onopen:', error);
          }
        };
        ws.onclose = () => {
          try {
            setIsKlineWsConnected(false);
          } catch (error) {
            console.error('Error in kline WebSocket onclose:', error);
          }
        };
        ws.onerror = (error) => {
          try {
            console.error('Kline WebSocket error:', error);
            setIsKlineWsConnected(false);
          } catch (err) {
            console.error('Error handling kline WebSocket error:', err);
          }
        };
      }
    } catch (error) {
      console.error('Error creating kline WebSocket connection:', error);
      setIsKlineWsConnected(false);
    }

    return () => {
      try {
        if (ws) {
          ws.close();
        }
      } catch (error) {
        console.error('Error closing kline WebSocket:', error);
      }
    };
  }, [candleTimeframe]);

  // Helper function to convert NewsItem to NewsArticle
  const convertNewsItemToArticle = (newsItem: NewsItem): NewsArticle => {
    return {
      id: newsItem.id,
      title: newsItem.title,
      titleAr: newsItem.titleAr,
      description: newsItem.summary,
      descriptionAr: newsItem.summaryAr,
      source: newsItem.source,
      url: `#news-${newsItem.id}`, // Placeholder URL
      publishedAt: newsItem.timestamp,
      category: newsItem.category,
      sentiment: newsItem.sentiment,
      impact: newsItem.impact,
    };
  };

  // Initialize NewsStreamEngine for real-time news
  useEffect(() => {
    let newsStream: NewsStreamEngine | null = null;

    const handleNewsReceived = (newsItem: NewsItem) => {
      const timestamp = new Date().toLocaleTimeString('ar-SA');
      // Silent - no logging to reduce console spam
      
      // Convert NewsItem to NewsArticle
      const newArticle = convertNewsItemToArticle(newsItem);
      
      // Add to existing news list (prepend to show newest first)
      setNews((prevNews) => {
        // Check if news already exists to avoid duplicates
        const exists = prevNews.some((n) => n.id === newsItem.id);
        if (exists) {
          return prevNews;
        }
        return [newArticle, ...prevNews];
      });

      // Auto-sync with NewsContext
      if (newsContextSetter) {
        const newsItems = [newsItem];
        newsContextSetter(newsItems);
      }
    };

    // Create and start news stream engine
    newsStream = createDefaultNewsStreamEngine(
      handleNewsReceived,
      (error, source) => {
        // Silent error - no logging to reduce console spam
      }
    );
    newsStream.start();

    return () => {
      if (newsStream) {
        newsStream.stop();
      }
    };
  }, []);

  // Initial data fetch
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        await Promise.all([
          refreshAll(),
          refreshCandleData("15min")
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };

    fetchInitialData();
    
    // Set up periodic refresh for historical data
    const interval = setInterval(() => {
      try {
        refreshAll();
        // Refresh candle data every 5 minutes to get latest historical data
        refreshCandleData("15min");
      } catch (error) {
        console.error('Error in periodic refresh:', error);
      }
    }, 60000); // Refresh every minute

    return () => clearInterval(interval);
  }, []);

  const refreshGoldPrice = async () => {
    setIsGoldPriceLoading(true);
    setErrors((prev) => ({ ...prev, goldPrice: undefined }));

    try {
      const price = await getGoldPriceCached();
      if (price) {
        setGoldPrice(price);
      } else {
        setErrors((prev) => ({
          ...prev,
          goldPrice: "Failed to fetch gold price",
        }));
      }
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        goldPrice: "Error fetching gold price",
      }));
      // Silent error
    } finally {
      setIsGoldPriceLoading(false);
    }
  };

  const refreshNews = useCallback(async (forceRefresh: boolean = true) => {
    setIsNewsLoading(true);
    setErrors((prev) => ({ ...prev, news: undefined }));

    try {
      // Force refresh to bypass cache and get fresh news
      const newsData = await getNewsCached(forceRefresh);
      
      // Merge new news with existing news (keep old news, add new ones at the top)
      setNews((prevNews) => {
        // Create a map of existing news IDs for quick lookup
        const existingIds = new Set(prevNews.map(item => item.id));
        
        // Start with new news
        const mergedNews = [...newsData];
        
        // Add old news that are not in the new data (keep them)
        prevNews.forEach(oldItem => {
          if (!existingIds.has(oldItem.id) || !newsData.find(n => n.id === oldItem.id)) {
            // Only keep news from last 7 days
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            if (oldItem.publishedAt >= sevenDaysAgo) {
              mergedNews.push(oldItem);
            }
          }
        });
        
        // Remove duplicates and sort by date (newest first)
        const uniqueNews = mergedNews.filter((article, index, self) =>
          index === self.findIndex(a => a.id === article.id)
        );
        
        uniqueNews.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
        
        // Update NewsContext with merged news
        if (newsContextSetter && uniqueNews.length > 0) {
          const newsItems = uniqueNews.map((article) => ({
            id: article.id,
            timestamp: article.publishedAt,
            title: article.title,
            titleAr: article.titleAr || article.title,
            source: article.source,
            category: article.category,
            sentiment: article.sentiment || "neutral",
            impact: article.impact || "medium",
            summary: article.description,
            summaryAr: article.descriptionAr || article.description,
            url: article.url,
          }));
          newsContextSetter(newsItems);
        }
        
        return uniqueNews;
      });
    } catch (error) {
      setErrors((prev) => ({ ...prev, news: "Error fetching news" }));
      // Silent error
    } finally {
      setIsNewsLoading(false);
    }
  }, [newsContextSetter]);

  // Fast news refresh interval (every 1 minute with force refresh)
  useEffect(() => {
    const newsInterval = setInterval(() => {
      refreshNews(true); // Force refresh to bypass cache and get fresh news
    }, 60000); // Refresh news every 1 minute

    return () => clearInterval(newsInterval);
  }, [refreshNews]);

  const refreshCandleData = useCallback(async (
    interval: "1min" | "5min" | "15min" | "30min" | "60min" | "daily" = "15min"
  ) => {
    // Silent refresh
    setIsCandleDataLoading(true);
    setErrors((prev) => ({ ...prev, candleData: undefined }));

    try {
      const historical = await getHistoricalData(interval);
      // Silent success

      // Only use real data - clear if no data available
      if (historical.length === 0) {
        // Silent - no data available
        setCandleData([]);
        candleDataMapRef.current.clear();
        setErrors((prev) => ({
          ...prev,
          candleData: "No historical data available. Please check your internet connection.",
        }));
        return;
      }

      const candles = historical.map(historicalToCandleData);
      // Silent conversion

      // Sort by timestamp (oldest first)
      candles.sort((a, b) => {
        const timeA = a.fullDate || new Date(a.time).getTime();
        const timeB = b.fullDate || new Date(b.time).getTime();
        return timeA - timeB;
      });

      // دمج البيانات مع الموجودة بدلاً من clear (منع القفزات)
      // إضافة/تحديث الشموع في الـ map بدون clear
      candles.forEach((candle) => {
        const key = candle.fullDate || new Date(candle.time).getTime();
        candleDataMapRef.current.set(key, candle);
      });

      // تحديث state من الـ map (يحتوي على جميع البيانات - القديمة والجديدة)
      const mergedCandles = Array.from(candleDataMapRef.current.values()).sort(
        (a, b) => {
          const timeA = a.fullDate || new Date(a.time).getTime();
          const timeB = b.fullDate || new Date(b.time).getTime();
          return timeA - timeB;
        }
      );

      setCandleData(mergedCandles);
      // Silent success
    } catch (error) {
      // Clear data on error - no mock fallback
      // Silent error
      setCandleData([]);
      candleDataMapRef.current.clear();
      setErrors((prev) => ({
        ...prev,
        candleData: error instanceof Error ? error.message : "Error fetching candle data",
      }));
    } finally {
      setIsCandleDataLoading(false);
      // Silent completion
    }
  }, []); // Empty deps - function is stable

  const refreshAll = async () => {
    setIsLoading(true);
    setIsNewsLoading(true);
    setErrors({});

    try {
      // News can take a while (many feeds). Start it now, but don't hold the
      // price/chart screens on it.
      const newsPromise = getNewsCached(false); // Use cache for initial load

      // Fetch market data in parallel
      const [price, historical, fed, inf, sentiment] =
        await Promise.all([
          getGoldPriceCached(),
          getHistoricalData("15min"),
          getFedFundsRate(),
          getInflationData(),
          getTwitterSentiment(),
        ]);

      if (price) setGoldPrice(price);
      setHistoricalData(historical);
      if (fed) setFedRate(fed);
      if (inf) setInflation(inf);
      if (sentiment) setTwitterSentiment(sentiment);
      setIsLoading(false);

      const newsData = await newsPromise;
      setNews(newsData);

      // Auto-sync with NewsContext if available
      if (newsContextSetter && newsData.length > 0) {
        // Convert NewsArticle[] to NewsItem[] format
        const newsItems = newsData.map((article) => ({
          id: article.id,
          timestamp: article.publishedAt,
          title: article.title,
          titleAr: article.titleAr || article.title,
          source: article.source,
          category: article.category,
          sentiment: article.sentiment || "neutral",
          impact: article.impact || "medium",
          summary: article.description,
          summaryAr: article.descriptionAr || article.description,
        }));
        newsContextSetter(newsItems);
      }
    } catch (error) {
      // Silent error
      setErrors({
        goldPrice: "Error fetching data",
        news: "Error fetching news",
      });
    } finally {
      setIsLoading(false);
      setIsNewsLoading(false);
    }
  };

  const value: DataIntegrationContextType = {
    goldPrice,
    news,
    historicalData,
    candleData,
    fedRate,
    inflation,
    twitterSentiment,
    isLoading,
    isGoldPriceLoading,
    isNewsLoading,
    isHistoricalDataLoading,
    isCandleDataLoading,
    errors,
    refreshGoldPrice,
    refreshNews,
    refreshCandleData,
    refreshAll,
    wsConnection,
    klineWsConnection,
    isWebSocketConnected,
    isKlineWsConnected,
    candleTimeframe,
    setCandleTimeframe,
  };

  return (
    <DataIntegrationContext.Provider value={value}>
      {children}
    </DataIntegrationContext.Provider>
  );
}

/**
 * Hook للوصول إلى Data Integration context
 */
export function useDataIntegration() {
  const context = useContext(DataIntegrationContext);
  if (!context) {
    throw new Error(
      "useDataIntegration must be used within DataIntegrationProvider"
    );
  }
  return context;
}
