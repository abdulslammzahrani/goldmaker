/**
 * Data Integration Service
 * خدمة التكامل الشاملة لربط جميع مصادر البيانات
 */

// Browser-compatible RSS parsing (no external library needed)

// ============================================================================
// Translation Service
// ============================================================================

/**
 * ترجمة النص إلى العربية باستخدام MyMemory Translation API (مجاني)
 */
// Translation rate limiting - track last request time
let lastTranslationRequest = 0;
const TRANSLATION_DELAY = 200; // 200ms delay between requests (5 requests/second max)

async function translateToArabic(text: string): Promise<string> {
  if (!text || text.trim().length === 0) {
    return text;
  }

  // Check if text is already in Arabic (contains Arabic characters)
  const arabicRegex = /[\u0600-\u06FF]/;
  if (arabicRegex.test(text)) {
    // Already in Arabic, return as is
    return text;
  }

  // Rate limiting: wait if needed
  const now = Date.now();
  const timeSinceLastRequest = now - lastTranslationRequest;
  if (timeSinceLastRequest < TRANSLATION_DELAY) {
    await new Promise(resolve => setTimeout(resolve, TRANSLATION_DELAY - timeSinceLastRequest));
  }
  lastTranslationRequest = Date.now();

  // Limit text length for free API (500 chars)
  const textToTranslate = text.substring(0, 500);

  try {
    // Use MyMemory Translation API (free, supports CORS)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        textToTranslate
      )}&langpair=en|ar`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);

    // Handle rate limiting (429) - silent fail to avoid console spam
    if (response.status === 429) {
      return text; // Return original text without logging
    }

    if (!response.ok) {
      // Silent fail to avoid console spam
      return text;
    }

    const data = await response.json();

    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      const translated = data.responseData.translatedText;
      // Clean up translation (remove extra spaces, fix common issues)
      const cleaned = translated.trim().replace(/\s+/g, ' ');
      return cleaned;
    }

    // Fallback: return original text if translation fails
    return text;
  } catch (error: unknown) {
    // Don't log every error to avoid console spam
    if (error instanceof Error && error.name !== "AbortError") {
      // Silent error
    }
    return text;
  }
}

/**
 * ترجمة مقالة أخبار كاملة (عنوان + وصف)
 * مع rate limiting لتجنب تجاوز الحد المسموح
 */
async function translateNewsArticle(article: {
  title: string;
  description: string;
}): Promise<{ titleAr: string; descriptionAr: string }> {
  try {
    // Check if already in Arabic
    const arabicRegex = /[\u0600-\u06FF]/;
    const titleIsArabic = arabicRegex.test(article.title);
    const descIsArabic = arabicRegex.test(article.description);

    // Translate sequentially to respect rate limits (not in parallel)
    let titleAr = article.title;
    let descriptionAr = article.description;

    if (!titleIsArabic) {
      titleAr = await translateToArabic(article.title);
    }

    // Add delay between title and description translation
    if (!descIsArabic) {
      await new Promise(resolve => setTimeout(resolve, TRANSLATION_DELAY));
      descriptionAr = await translateToArabic(article.description.substring(0, 500));
    }

    // Ensure we have translations (fallback to original if translation failed)
    return {
      titleAr: titleAr || article.title,
      descriptionAr: descriptionAr || article.description,
    };
  } catch (error) {
    // Fallback: return original text
    return {
      titleAr: article.title,
      descriptionAr: article.description,
    };
  }
}

// ============================================================================
// Types & Interfaces
// ============================================================================

export interface GoldPriceData {
  price: number;
  currency: string;
  timestamp: Date;
  change24h: number;
  changePercent24h: number;
  source: string;
  dayHigh?: number;
  dayLow?: number;
  volume?: number;
  avgVolume?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  source: string;
  url: string;
  publishedAt: Date;
  category: "gold" | "usd" | "fed" | "geopolitical" | "markets";
  sentiment?: "bullish" | "bearish" | "neutral";
  impact?: "high" | "medium" | "low";
}

export interface HistoricalPriceData {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CandleData {
  time: string;
  fullDate?: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  price: number;
  isRecent?: boolean;
}

export interface EconomicData {
  indicator: string;
  value: number;
  unit: string;
  date: Date;
  change?: number;
  changePercent?: number;
}

export interface SentimentData {
  source: string;
  sentiment: number; // 0-100
  volume: number;
  timestamp: Date;
}

// ============================================================================
// Configuration
// ============================================================================

interface APIConfig {
  goldAPI: {
    apiKey: string;
    baseUrl: string;
  };
  newsAPI: {
    apiKey: string;
    baseUrl: string;
  };
  alphaVantage: {
    apiKey: string;
    baseUrl: string;
  };
  fred: {
    apiKey: string;
    baseUrl: string;
  };
  twitter: {
    bearerToken: string;
    baseUrl: string;
  };
  binance: {
    wsUrl: string;
    spotApiUrl: string;
    futuresWsUrl: string;
    futuresApiUrl: string;
  };
}

// Paid APIs are called through our own server proxy (/api/proxy, see api/proxy.ts),
// which adds the secret keys on the server. The keys are never in the browser bundle.
// Set VITE_ENABLE_API_PROXY=false to turn these sources off (for example with plain `vite dev`).
const API_PROXY_ENABLED = import.meta.env.VITE_ENABLE_API_PROXY !== "false";
const PROXY_FLAG = API_PROXY_ENABLED ? "server" : "";
const proxyBase = (provider: string) =>
  `${typeof window !== "undefined" ? window.location.origin : ""}/api/proxy/${provider}`;

const getAPIConfig = (): APIConfig => {
  return {
    goldAPI: {
      apiKey: PROXY_FLAG,
      baseUrl: proxyBase("goldapi"),
    },
    newsAPI: {
      apiKey: PROXY_FLAG,
      baseUrl: proxyBase("newsapi"),
    },
    alphaVantage: {
      apiKey: PROXY_FLAG,
      baseUrl: proxyBase("alphavantage"),
    },
    fred: {
      apiKey: PROXY_FLAG,
      baseUrl: proxyBase("fred"),
    },
    twitter: {
      // Not proxied yet: a bearer token must never be shipped to the browser.
      bearerToken: "",
      baseUrl: "https://api.twitter.com/2",
    },
    binance: {
      wsUrl: "wss://stream.binance.com:9443/ws",
      spotApiUrl: "https://api.binance.com/api/v3",
      futuresWsUrl: "wss://fstream.binance.com/ws",
      futuresApiUrl: "https://fapi.binance.com/fapi/v1",
    },
  };
};

// ============================================================================
// Gold Price APIs
// ============================================================================

/**
 * الحصول على سعر الذهب من GoldAPI.io
 */
export async function getGoldPriceFromGoldAPI(): Promise<GoldPriceData | null> {
  const config = getAPIConfig();
  if (!config.goldAPI.apiKey) {
    // Silent - no API key
    return null;
  }

  try {
    const response = await fetch(`${config.goldAPI.baseUrl}/XAU/USD`, {
      headers: {
        "x-access-token": config.goldAPI.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`GoldAPI error: ${response.status}`);
    }

    const data = await response.json();
    return {
      price: data.price,
      currency: "USD",
      timestamp: new Date(data.timestamp * 1000),
      change24h: data.ch_24h || 0,
      changePercent24h: data.chp_24h || 0,
      source: "GoldAPI.io",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر USDT/USD للتحويل
 */
async function getUSDTToUSD(): Promise<number> {
  try {
    // Binance Spot - USDT/USD
    const response = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=USDTUSD", {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    
    if (response.ok) {
      const data = await response.json();
      return parseFloat(data.price) || 1;
    }
  } catch (error) {
    // Silent error
  }
  
  // Default: USDT ≈ USD (1:1)
  return 1;
}

/**
 * الحصول على سعر الذهب من Binance Spot API (مجاني - لا يحتاج API key)
 * يحاول XAUUSDT على Spot، وإذا فشل يستخدم Futures ويحول إلى USD
 */
export async function getGoldPriceFromBinanceSpot(): Promise<GoldPriceData | null> {
  const config = getAPIConfig();
  
  try {
    // جرب Binance Spot أولاً - XAUUSDT
    const response = await fetch(`${config.binance.spotApiUrl}/ticker/24hr?symbol=XAUUSDT`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      const currentPrice = parseFloat(data.lastPrice);
      const openPrice = parseFloat(data.openPrice);
      const change24h = currentPrice - openPrice;
      const changePercent24h = openPrice !== 0 ? (change24h / openPrice) * 100 : 0;

      // تحويل من USDT إلى USD (عادة 1:1)
      const usdtToUsd = await getUSDTToUSD();
      const priceInUSD = currentPrice * usdtToUsd;

      return {
        price: priceInUSD,
        currency: "USD",
        timestamp: new Date(),
        change24h: change24h * usdtToUsd,
        changePercent24h,
        source: "Binance Spot",
      };
    }
    
    // إذا فشل Spot، استخدم Futures
    return null;
  } catch (error) {
    // Silent error - سيتم استخدام مصادر أخرى
    return null;
  }
}

/**
 * الحصول على سعر الذهب من Binance Futures REST API (fallback)
 * يحول من USDT إلى USD
 */
export async function getGoldPriceFromBinanceREST(): Promise<GoldPriceData | null> {
  const config = getAPIConfig();
  
  try {
    // Binance Futures 24hr ticker price
    const response = await fetch(`${config.binance.futuresApiUrl}/ticker/24hr?symbol=XAUUSDT`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Binance Futures REST error: ${response.status}`);
    }

    const data = await response.json();
    const currentPrice = parseFloat(data.lastPrice);
    const openPrice = parseFloat(data.openPrice);
    
    // تحويل من USDT إلى USD
    const usdtToUsd = await getUSDTToUSD();
    const priceInUSD = currentPrice * usdtToUsd;
    const change24h = (currentPrice - openPrice) * usdtToUsd;
    const changePercent24h = openPrice !== 0 ? (change24h / (openPrice * usdtToUsd)) * 100 : 0;

    return {
      price: priceInUSD,
      currency: "USD",
      timestamp: new Date(),
      change24h,
      changePercent24h,
      source: "Binance Futures",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من ExchangeRate-API (مجاني - لا يحتاج API key)
 * يستخدم سعر الصرف الحالي XAU/USD
 */
export async function getGoldPriceFromExchangeRateAPI(): Promise<GoldPriceData | null> {
  try {
    // ExchangeRate-API مجاني - يعيد سعر XAU/USD
    const response = await fetch("https://api.exchangerate-api.com/v4/latest/XAU", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`ExchangeRate-API error: ${response.status}`);
    }

    const data = await response.json();
    const price = data.rates?.USD;
    
    if (!price || isNaN(price)) {
      return null;
    }

    return {
      price,
      currency: "USD",
      timestamp: new Date(),
      change24h: 0, // لا يوفر تغيير 24h
      changePercent24h: 0,
      source: "ExchangeRate-API",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من MetalPriceAPI (مجاني - لا يحتاج API key)
 * يعيد السعر العالمي الحقيقي للذهب
 */
export async function getGoldPriceFromMetalPriceAPI(): Promise<GoldPriceData | null> {
  try {
    // MetalPriceAPI مجاني - يعيد سعر الذهب بالدولار
    const response = await fetch("https://api.metalpriceapi.com/v1/latest?api_key=free&base=XAU&currencies=USD", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      // إذا فشل، جرب بدون API key
      const response2 = await fetch("https://api.metalpriceapi.com/v1/latest?base=XAU&currencies=USD", {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });
      
      if (!response2.ok) {
        throw new Error(`MetalPriceAPI error: ${response2.status}`);
      }
      
      const data2 = await response2.json();
      const price = data2.rates?.USD;
      
      if (!price || isNaN(price)) {
        return null;
      }

      return {
        price,
        currency: "USD",
        timestamp: new Date(),
        change24h: 0,
        changePercent24h: 0,
        source: "MetalPriceAPI",
      };
    }

    const data = await response.json();
    const price = data.rates?.USD;
    
    if (!price || isNaN(price)) {
      return null;
    }

    return {
      price,
      currency: "USD",
      timestamp: new Date(),
      change24h: 0,
      changePercent24h: 0,
      source: "MetalPriceAPI",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من Fixer.io (مجاني - لا يحتاج API key)
 * يعيد السعر العالمي الحقيقي
 */
export async function getGoldPriceFromFixerIO(): Promise<GoldPriceData | null> {
  try {
    // Fixer.io free tier - XAU/USD
    const response = await fetch("https://api.fixer.io/latest?base=XAU&symbols=USD", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Fixer.io error: ${response.status}`);
    }

    const data = await response.json();
    const price = data.rates?.USD;
    
    if (!price || isNaN(price)) {
      return null;
    }

    return {
      price,
      currency: "USD",
      timestamp: new Date(data.date || Date.now()),
      change24h: 0,
      changePercent24h: 0,
      source: "Fixer.io",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من Alpha Vantage (إذا كان API key متوفر)
 * يعيد السعر العالمي الحقيقي
 */
export async function getGoldPriceFromAlphaVantage(): Promise<GoldPriceData | null> {
  const config = getAPIConfig();
  if (!config.alphaVantage.apiKey) {
    return null;
  }

  try {
    // Alpha Vantage - CURRENCY_EXCHANGE_RATE
    const response = await fetch(
      `${config.alphaVantage.baseUrl}?function=CURRENCY_EXCHANGE_RATE&from_currency=XAU&to_currency=USD&apikey=${config.alphaVantage.apiKey}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Alpha Vantage error: ${response.status}`);
    }

    const data = await response.json();
    const exchangeRate = data["Realtime Currency Exchange Rate"];
    
    if (!exchangeRate) {
      return null;
    }

    const price = parseFloat(exchangeRate["5. Exchange Rate"]);
    
    if (!price || isNaN(price)) {
      return null;
    }

    return {
      price,
      currency: "USD",
      timestamp: new Date(),
      change24h: 0,
      changePercent24h: 0,
      source: "Alpha Vantage",
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من مصادر متعددة واختيار الأحدث والأكثر دقة
 * يجرب جميع المصادر ويعيد أول نتيجة صحيحة
 * الأولوية: APIs العالمية (XAU/USD) > Binance Spot > GoldAPI > Futures
 */
export async function getGoldPriceFromMultipleSources(): Promise<GoldPriceData | null> {
  // جرب جميع المصادر بالتوازي - الأولوية للمصادر العالمية التي تعطي XAU/USD مباشرة
  const sources = [
    getGoldPriceFromExchangeRateAPI(),  // الأولوية - ExchangeRate-API (XAU/USD مباشرة - مجاني)
    getGoldPriceFromMetalPriceAPI(),    // MetalPriceAPI (XAU/USD مباشرة - مجاني)
    getGoldPriceFromFixerIO(),          // Fixer.io (XAU/USD مباشرة - مجاني)
    getGoldPriceFromAlphaVantage(),     // Alpha Vantage (XAU/USD مباشرة - يحتاج API key)
    getGoldPriceFromGoldAPI(),          // GoldAPI (XAU/USD مباشرة - يحتاج API key)
    getGoldPriceFromBinanceSpot(),      // Binance Spot (XAUUSDT - قد يحتاج تحويل)
    getGoldPriceFromBinanceREST(),      // Binance Futures (XAUUSDT - fallback - قد يكون مختلف)
  ];

  try {
    const results = await Promise.allSettled(sources);
    
    // اختر أول نتيجة ناجحة (APIs العالمية أولاً)
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        const priceData = result.value;
        // التحقق من أن السعر منطقي (بين $1500 و $5000)
        if (priceData.price > 1500 && priceData.price < 5000) {
          return priceData;
        }
      }
    }
    
    return null;
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب من Binance WebSocket
 * يستخدم Binance Futures (XAUUSDT متوفر فقط على Futures)
 * يحول من USDT إلى USD
 */
export function createBinanceWebSocket(
  onPriceUpdate: (price: GoldPriceData) => void
): WebSocket | null {
  const config = getAPIConfig();
  
  // Cache USDT/USD rate (عادة 1:1)
  let usdtToUsd = 1;
  
  // Get USDT/USD rate once
  getUSDTToUSD().then(rate => {
    usdtToUsd = rate;
  });

  try {
    // استخدام Futures WebSocket (XAUUSDT متوفر فقط على Futures)
    const ws = new WebSocket(config.binance.futuresWsUrl);

    ws.onopen = () => {
      // Subscribe to XAUUSDT ticker على Futures
      ws.send(
        JSON.stringify({
          method: "SUBSCRIBE",
          params: ["xauusdt@ticker"],
          id: 1,
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Handle subscription confirmation
        if (data.result === null && data.id === 1) {
          // Silent success
          return;
        }

        // Handle ticker data
        if (data.stream === "xauusdt@ticker" && data.data) {
          const ticker = data.data;
          const currentPrice = parseFloat(ticker.c); // Last price
          const changePercent24h = parseFloat(ticker.P) || 0; // Price change percent (24h)
          const change24h =
            parseFloat(ticker.p) || (currentPrice * changePercent24h) / 100; // Price change (24h) - absolute
          
          // تحويل من USDT إلى USD
          const priceInUSD = currentPrice * usdtToUsd;
          
          onPriceUpdate({
            price: priceInUSD,
            currency: "USD",
            timestamp: new Date(),
            change24h: change24h * usdtToUsd,
            changePercent24h,
            source: "Binance Futures",
          });
        }
        // Handle direct ticker format (without stream wrapper)
        else if (data.e === "24hrTicker" && data.s === "XAUUSDT") {
          const currentPrice = parseFloat(data.c); // Last price
          const changePercent24h = parseFloat(data.P) || 0; // Price change percent (24h)
          const change24h =
            parseFloat(data.p) || (currentPrice * changePercent24h) / 100; // Price change (24h) - absolute
          
          // تحويل من USDT إلى USD
          const priceInUSD = currentPrice * usdtToUsd;
          
          onPriceUpdate({
            price: priceInUSD,
            currency: "USD",
            timestamp: new Date(),
            change24h: change24h * usdtToUsd,
            changePercent24h,
            source: "Binance Futures",
          });
        }
      } catch (error) {
        // Silent error
      }
    };

    ws.onerror = (error) => {
      // Silent error
    };

    return ws;
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على بيانات الشموع من Binance Kline WebSocket
 * يستخدم Binance Futures لأن XAUUSDT متاح فقط على Futures
 */
export function createBinanceKlineWebSocket(
  interval: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" = "1m",
  onKlineUpdate: (candle: CandleData) => void
): WebSocket | null {
  const config = getAPIConfig();

  try {
    // استخدام Futures WebSocket لـ XAUUSDT
    const ws = new WebSocket(config.binance.futuresWsUrl);

    ws.onopen = () => {
      // Subscribe to XAUUSDT kline stream على Futures
      const stream = `xauusdt@kline_${interval}`;
      ws.send(
        JSON.stringify({
          method: "SUBSCRIBE",
          params: [stream],
          id: 1,
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Handle subscription confirmation
        if (data.result === null && data.id === 1) {
          // Silent success
          return;
        }

        // Handle kline stream format (with stream wrapper) - IMMEDIATE PROCESSING
        if (
          data.stream &&
          data.stream.includes("@kline") &&
          data.data &&
          data.data.k
        ) {
          const kline = data.data.k;
          // Only process if it's XAUUSDT - IMMEDIATE UPDATE
          if (kline.s === "XAUUSDT") {
            const candle: CandleData = {
              time: new Date(kline.t).toISOString(),
              fullDate: kline.t,
              open: parseFloat(kline.o),
              high: parseFloat(kline.h),
              low: parseFloat(kline.l),
              close: parseFloat(kline.c),
              volume: parseFloat(kline.v),
              price: parseFloat(kline.c), // Use close price as current price
              isRecent: !kline.x, // If kline is not closed yet, it's recent
            };
            // Call callback immediately - no delay
            onKlineUpdate(candle);
          }
        }
        // Handle direct kline format (without stream wrapper) - IMMEDIATE PROCESSING
        else if (data.e === "kline" && data.k && data.k.s === "XAUUSDT") {
          const kline = data.k;
          const candle: CandleData = {
            time: new Date(kline.t).toISOString(),
            fullDate: kline.t,
            open: parseFloat(kline.o),
            high: parseFloat(kline.h),
            low: parseFloat(kline.l),
            close: parseFloat(kline.c),
            volume: parseFloat(kline.v),
            price: parseFloat(kline.c),
            isRecent: !kline.x,
          };
          // Call callback immediately - no delay
          onKlineUpdate(candle);
        }
      } catch (parseError) {
        // Silent error
      }
    };

    ws.onerror = () => {
      // Silent error
    };

    return ws;
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على سعر الذهب - بدون fallback للبيانات الوهمية
 * يجرب مصادر متعددة للحصول على السعر العالمي الأحدث
 * السعر المباشر يأتي من Binance WebSocket في DataIntegrationContext
 */
export async function getGoldPrice(): Promise<GoldPriceData | null> {
  // جرب مصادر متعددة للحصول على السعر الأحدث
  const price = await getGoldPriceFromMultipleSources();

  // Return null if no real data - NO MOCK FALLBACK
  // Real-time price comes from Binance WebSocket in context
  return price;
}

// ============================================================================
// News APIs
// ============================================================================

/**
 * الحصول على الأخبار من NewsAPI.org
 * يدعم multiple queries و date range filtering
 */
export async function getNewsFromNewsAPI(
  queries: string[] = ['gold OR "gold price" OR "precious metals"'],
  language: string = "ar,en",
  pageSize: number = 20,
  fromDate?: Date,
  toDate?: Date
): Promise<NewsArticle[]> {
  const config = getAPIConfig();
  if (!config.newsAPI.apiKey) {
    // Silent - no API key
    return [];
  }

  try {
    const allArticles: NewsArticle[] = [];

    // Fetch news for each query
    for (const query of queries) {
      try {
        const url = new URL(`${config.newsAPI.baseUrl}/everything`);
        url.searchParams.set("q", query);
        url.searchParams.set("language", language);
        url.searchParams.set("sortBy", "publishedAt");
        url.searchParams.set("pageSize", Math.min(pageSize, 100).toString());
        url.searchParams.set("apiKey", config.newsAPI.apiKey);

        // Add date range if provided
        if (fromDate) {
          url.searchParams.set("from", fromDate.toISOString().split("T")[0]);
        }
        if (toDate) {
          url.searchParams.set("to", toDate.toISOString().split("T")[0]);
        }

        const response = await fetch(url.toString());

        if (!response.ok) {
          if (response.status === 429) {
            // Silent - rate limit reached
            break;
          }
          throw new Error(`NewsAPI error: ${response.status}`);
        }

        const data = await response.json();

        if (data.status === "ok" && data.articles) {
          interface NewsAPIArticle {
            title?: string;
            description?: string;
            content?: string;
            source?: { name?: string };
            url?: string;
            publishedAt?: string;
          }
          // Translate articles to Arabic (sequentially to respect rate limits)
          const articlesWithTranslation: NewsArticle[] = [];
          for (let index = 0; index < (data.articles as NewsAPIArticle[]).length; index++) {
            const article = (data.articles as NewsAPIArticle[])[index];
            const title = article.title || "No title";
            const description = article.description || article.content || "";

            // Translate to Arabic (with rate limiting)
            const translation = await translateNewsArticle({
              title,
              description,
            });

            articlesWithTranslation.push({
              id: `newsapi-${Date.now()}-${index}-${Math.random()
                .toString(36)
                .substr(2, 9)}`,
              title: title,
              titleAr: translation.titleAr,
              description: description,
              descriptionAr: translation.descriptionAr,
              source: article.source?.name || "Unknown",
              url: article.url || "",
              publishedAt: article.publishedAt
                ? new Date(article.publishedAt)
                : new Date(),
              category: categorizeNews(title, description),
              sentiment: analyzeSentiment(title, description),
              impact: estimateImpact(title, description),
            });
          }

          const articles = articlesWithTranslation;

          allArticles.push(...articles);
        }

        // Rate limiting: wait between requests
        if (queries.length > 1) {
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
      } catch (queryError) {
        // Silent error
        // Continue with next query
      }
    }

    // Remove duplicates based on title similarity
    const uniqueArticles = allArticles.filter(
      (article, index, self) =>
        index ===
        self.findIndex(
          (a) =>
            a.title.toLowerCase().trim() === article.title.toLowerCase().trim()
        )
    );

    // Sort by published date (newest first)
    uniqueArticles.sort(
      (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
    );

    return uniqueArticles.slice(0, pageSize);
  } catch (error) {
    // Silent error
    return [];
  }
}

/**
 * Helper function to get RSS feed through CORS proxy
 * Uses multiple reliable CORS proxies with faster timeouts
 */
async function fetchRSSThroughProxy(url: string): Promise<string> {
  // Try multiple CORS proxy services - prioritize most reliable ones
  const proxies = [
    // Our own server-side fetcher first (api/rss.ts): fast, cached, no third party.
    ...(API_PROXY_ENABLED
      ? [{ url: `${typeof window !== "undefined" ? window.location.origin : ""}/api/rss?url=${encodeURIComponent(url)}`, parseJson: false }]
      : []),
    // Public CORS proxies as a fallback
    {
      url: `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
      parseJson: false,
    },
    {
      url: `https://corsproxy.io/?${encodeURIComponent(url)}`,
      parseJson: false,
    },
    {
      url: `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
      parseJson: true,
      contentField: "contents",
    },
  ];

  for (const proxy of proxies) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout (faster)

      try {
        const response = await fetch(proxy.url, {
          method: "GET",
          headers: {
            Accept: "application/rss+xml, application/xml, text/xml, application/json, */*",
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          continue; // Try next proxy
        }

        // Handle different proxy response formats
        const data = await response.text();

        // If proxy returns JSON wrapper
        if (proxy.parseJson && proxy.contentField) {
          try {
            const json = JSON.parse(data);
            if (json[proxy.contentField]) {
              const content = json[proxy.contentField];
              if (content.includes("<?xml") || content.includes("<rss") || content.includes("<feed")) {
                return content;
              }
            }
          } catch {
            // Not JSON, check if it's direct XML
          }
        }

        // Check if we got valid XML/RSS content directly
        if (data.includes("<?xml") || data.includes("<rss") || data.includes("<feed")) {
          return data;
        }

        // If not valid RSS, try next proxy
        continue;
      } catch (fetchError: unknown) {
        clearTimeout(timeoutId);
        // Silently continue to next proxy (don't spam console)
        continue;
      }
    } catch {
      // Silently continue to next proxy
      continue;
    }
  }

  throw new Error("All CORS proxies failed");
}

/**
 * جلب الأخبار من JSON API (بدلاً من RSS)
 * يدعم RSS2JSON و NewsAPI و APIs أخرى
 */
async function getNewsFromJSONAPI(apiUrl: string): Promise<NewsArticle[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // NewsAPI requires API key for most endpoints
      if (response.status === 401 || response.status === 403) {
        return []; // Skip, will try other sources
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Handle RSS2JSON format
    if (data.status === "ok" && data.items) {
      interface RSS2JSONItem {
        title: string;
        description?: string;
        content?: string;
        link: string;
        pubDate: string;
        author?: string;
      }

      const items = data.items as RSS2JSONItem[];
      const filteredItems = items.filter((item) => item.title && item.link);

      // Translate all articles sequentially to respect rate limits
      const translatedArticles: NewsArticle[] = [];
      for (let index = 0; index < filteredItems.length; index++) {
        const item = filteredItems[index];
        const title = item.title || "No title";
        const description = item.description || item.content || "";
        const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();

        // Translate to Arabic (with rate limiting)
        const translation = await translateNewsArticle({
          title,
          description,
        });

        translatedArticles.push({
          id: `rss2json-${Date.now()}-${index}-${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          title: title,
          titleAr: translation.titleAr,
          description: description.substring(0, 500),
          descriptionAr: translation.descriptionAr,
          source: item.author || data.feed?.title || "RSS Feed",
          url: item.link || "#",
          publishedAt: pubDate,
          category: categorizeNews(title, description),
          sentiment: analyzeSentiment(title, description),
          impact: estimateImpact(title, description),
        });
      }

      return translatedArticles
        .filter((article: NewsArticle) => {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          return article.publishedAt >= sevenDaysAgo;
        })
        .sort(
          (a: NewsArticle, b: NewsArticle) =>
            b.publishedAt.getTime() - a.publishedAt.getTime()
        );
    }

    // Handle other JSON API formats (NewsAPI, etc.)
    interface JSONArticle {
      title?: string;
      description?: string;
      summary?: string;
      content?: string;
      url?: string;
      link?: string;
      publishedAt?: string;
      pubDate?: string;
      date?: string;
      source?: { name?: string };
      author?: string;
    }

    const articles = (data.articles ||
      data.items ||
      data.results ||
      data.data ||
      []) as JSONArticle[];

    const filteredArticles = articles.filter(
      (item) => item.title && (item.url || item.link)
    );

    // Translate all articles to Arabic sequentially to respect rate limits
    const translatedArticles: NewsArticle[] = [];
    for (let index = 0; index < filteredArticles.length; index++) {
      const item = filteredArticles[index];
      const title = item.title || "No title";
      const description = item.description || item.summary || item.content || "";
      const pubDate = item.publishedAt || item.pubDate || item.date || new Date();

      // Translate to Arabic (with rate limiting)
      const translation = await translateNewsArticle({
        title,
        description,
      });

      translatedArticles.push({
        id: `json-${Date.now()}-${index}-${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        title: title,
        titleAr: translation.titleAr,
        description: description.substring(0, 500),
        descriptionAr: translation.descriptionAr,
        source: item.source?.name || item.author || "News API",
        url: item.url || item.link || "#",
        publishedAt: new Date(pubDate),
        category: categorizeNews(title, description),
        sentiment: analyzeSentiment(title, description),
        impact: estimateImpact(title, description),
      });
    }

    return translatedArticles
      .filter((article: NewsArticle) => {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return article.publishedAt >= sevenDaysAgo;
      })
      .sort(
        (a: NewsArticle, b: NewsArticle) =>
          b.publishedAt.getTime() - a.publishedAt.getTime()
      );
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      // Silent timeout
    } else {
      // Silent error
    }
    return [];
  }
}

/**
 * Browser-compatible RSS XML parser using DOMParser
 * No external library needed - works natively in all browsers
 */
function parseRSSWithDOMParser(xmlContent: string): { title: string; items: Array<{ title: string; link: string; description: string; pubDate: string }> } | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, "text/xml");
    
    // Check for parsing errors
    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      return null;
    }

    // Get feed title
    const feedTitle = doc.querySelector("channel > title, feed > title")?.textContent || "RSS Feed";

    // Get items (RSS 2.0 uses 'item', Atom uses 'entry')
    const itemElements = doc.querySelectorAll("item, entry");
    const items: Array<{ title: string; link: string; description: string; pubDate: string }> = [];

    itemElements.forEach((item) => {
      const title = item.querySelector("title")?.textContent || "";
      
      // Handle different link formats (RSS vs Atom)
      let link = item.querySelector("link")?.textContent || "";
      if (!link) {
        // Atom uses href attribute
        link = item.querySelector("link")?.getAttribute("href") || "";
      }
      
      // Get description (RSS uses description, Atom uses summary or content)
      const description = 
        item.querySelector("description")?.textContent ||
        item.querySelector("summary")?.textContent ||
        item.querySelector("content")?.textContent ||
        item.querySelector("content\\:encoded")?.textContent ||
        "";
      
      // Get publish date
      const pubDate = 
        item.querySelector("pubDate")?.textContent ||
        item.querySelector("published")?.textContent ||
        item.querySelector("updated")?.textContent ||
        new Date().toISOString();

      if (title && link) {
        items.push({ title, link, description, pubDate });
      }
    });

    return { title: feedTitle, items };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على الأخبار من RSS Feed
 * Uses browser-native DOMParser (no external dependencies)
 */
export async function getNewsFromRSS(url: string): Promise<NewsArticle[]> {
  try {
    // First, try to fetch RSS through CORS proxy
    let rssContent: string;
    try {
      rssContent = await fetchRSSThroughProxy(url);
    } catch (proxyError) {
      // Silent - trying direct fetch
      // Fallback: try direct fetch (may fail due to CORS)
      try {
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/rss+xml, application/xml, text/xml, */*",
          },
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch RSS: ${response.status}`);
        }
        rssContent = await response.text();
      } catch (directError) {
        // Silent - direct fetch also failed
        return [];
      }
    }

    // Parse RSS using browser-native DOMParser
    const feed = parseRSSWithDOMParser(rssContent);

    if (!feed || !feed.items || feed.items.length === 0) {
      return [];
    }

    // Translate all articles to Arabic sequentially to respect rate limits
    const translatedArticles: NewsArticle[] = [];
    for (let index = 0; index < feed.items.length; index++) {
      const item = feed.items[index];
      const title = item.title || "No title";
      const description = item.description || "";
      const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();

      // Translate to Arabic (with rate limiting)
      const translation = await translateNewsArticle({
        title,
        description,
      });

      translatedArticles.push({
        id: `rss-${Date.now()}-${index}-${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        title: title,
        titleAr: translation.titleAr,
        description: description.substring(0, 500), // Limit description length
        descriptionAr: translation.descriptionAr,
        source: feed.title || "RSS Feed",
        url: item.link || "",
        publishedAt: pubDate,
        category: categorizeNews(title, description),
        sentiment: analyzeSentiment(title, description),
        impact: estimateImpact(title, description),
      });
    }

    return translatedArticles
      .filter((article) => {
        // Filter out articles older than 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return article.publishedAt >= sevenDaysAgo;
      })
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
  } catch (error) {
    // Log errors but don't spam console
    const errorMessage = error instanceof Error ? error.message : String(error);
    // Silent error
    return [];
  }
}

/**
 * الحصول على الأخبار (مع fallback ذكي)
 * الترتيب: NewsAPI -> RSS Feeds -> Empty array if no sources available
 */
export async function getNews(): Promise<NewsArticle[]> {
  const config = getAPIConfig();
  let news: NewsArticle[] = [];

  // Try NewsAPI first if API key is configured
  if (config.newsAPI.apiKey) {
    try {
      const queries = [
        // Gold-specific queries (English)
        'gold OR "gold price" OR "precious metals" OR "XAU/USD" OR "gold futures" OR "gold bullion"',
        'federal reserve OR "fed rate" OR "interest rate" OR "FOMC" OR "Jerome Powell"',
        'USD OR "dollar index" OR "currency market" OR "DXY" OR "US dollar"',
        'geopolitical OR "middle east" OR "tension" OR "crisis" OR "war"',
        // Arabic queries
        'ذهب OR "سعر الذهب" OR "المعادن الثمينة"',
        'الفيدرالي OR "سعر الفائدة" OR "البنك المركزي"',
        'الدولار OR "مؤشر الدولار"',
      ];

      news = await getNewsFromNewsAPI(queries, "ar,en", 30); // Increased to 30

      if (news.length > 0) {
        return news;
      }
    } catch (error) {
      // Silent - trying RSS feeds
    }
  }

  // Try JSON-based news APIs first (better CORS support)
  const jsonNewsAPIs = [
    // Alternative: Use public RSS-to-JSON converters for gold-specific sources
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=XAUUSD=X&region=US&lang=en-US"
    )}`,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F&region=US&lang=en-US"
    )}`,
    // Gold-specific sources via RSS2JSON
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      "https://www.kitco.com/rss/gold.xml"
    )}`,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      "https://www.investing.com/rss/news_285.rss"
    )}`,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
      "https://www.fxstreet.com/rss/news"
    )}`,
  ];

  // Try JSON APIs first
  for (const apiUrl of jsonNewsAPIs) {
    try {
      const jsonNews = await getNewsFromJSONAPI(apiUrl);
      if (jsonNews.length > 0) {
        news = [...news, ...jsonNews];
        if (news.length >= 50) break; // Increased limit for more sources
      }
    } catch (error) {
      // Silent error
      continue;
    }
  }

  // Fallback to RSS feeds with better CORS support
  if (news.length < 20) {
    const rssFeeds = [
      // Gold-specific sources (high priority)
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=XAUUSD=X&region=US&lang=en-US",
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F&region=US&lang=en-US", // Gold Futures
      "https://www.kitco.com/rss/gold.xml", // Kitco Gold News
      "https://www.investing.com/rss/news_285.rss", // Investing.com Gold
      "https://www.fxstreet.com/rss/news", // FXStreet Gold
      "https://goldprice.org/rss", // Gold Price RSS

      // Global financial sources
      "https://feeds.bloomberg.com/markets/news.rss", // Bloomberg Markets
      "https://www.ft.com/rss/home", // Financial Times
      "https://feeds.a.dj.com/rss/RSSMarketsMain.xml", // Wall Street Journal
      "https://seekingalpha.com/market_currents.xml", // Seeking Alpha

      // General news sources with better CORS support
      "https://rss.cnn.com/rss/edition.rss",
      "https://feeds.bbci.co.uk/news/business/rss.xml",
      "https://www.cnbc.com/id/100003114/device/rss/rss.html",
      "https://www.marketwatch.com/rss/topstories",
      "https://feeds.reuters.com/reuters/businessNews",

      // Arabic sources
      "https://www.alarabiya.net/rss/business", // العربية Business
      "https://www.cnbc.com/arabic/rss", // CNBC Arabia (if available)
    ];

    const rssPromises = rssFeeds.map((feed) => getNewsFromRSS(feed));
    const rssResults = await Promise.allSettled(rssPromises);

    let successfulFeeds = 0;
    let failedFeeds = 0;

    for (const result of rssResults) {
      if (result.status === "fulfilled" && result.value.length > 0) {
        news = [...news, ...result.value];
        successfulFeeds++;
        if (news.length >= 50) break; // Increased limit for more sources
      } else if (result.status === "rejected") {
        failedFeeds++;
      }
    }

    // Silent - no logging to reduce console spam
  }

  // Remove duplicates
  const uniqueNews = news.filter(
    (article, index, self) =>
      index ===
      self.findIndex(
        (a) =>
          a.title.toLowerCase().trim() === article.title.toLowerCase().trim()
      )
  );

  // Sort by date (newest first)
  uniqueNews.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  if (uniqueNews.length > 0) {
    return uniqueNews.slice(0, 50); // Return more news with new sources
  }

  // Try one more time with RSS2JSON service (reliable RSS-to-JSON converter)
  try {
    const rss2JsonFeeds = [
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=XAUUSD=X",
      "https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F",
      "https://feeds.reuters.com/reuters/businessNews",
      "https://rss.cnn.com/rss/edition.rss",
    ];

    for (const feedUrl of rss2JsonFeeds) {
      try {
        const jsonUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
          feedUrl
        )}`;
        const jsonNews = await getNewsFromJSONAPI(jsonUrl);
        if (jsonNews.length > 0) {
          news = [...news, ...jsonNews];
          if (news.length >= 10) break;
        }
      } catch (feedError) {
        // Silent error
        continue;
      }
    }

    if (news.length > 0) {
      const uniqueFinal = news.filter(
        (article, index, self) =>
          index ===
          self.findIndex(
            (a) =>
              a.title.toLowerCase().trim() ===
              article.title.toLowerCase().trim()
          )
      );
      uniqueFinal.sort(
        (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()
      );
      return uniqueFinal.slice(0, 20);
    }
  } catch (finalError) {
    // Silent fail
  }

  // No real news sources available - return empty array instead of mock data
  return [];
}

// ============================================================================
// Historical Price Data (Technical Analysis)
// ============================================================================

/**
 * الحصول على البيانات التاريخية من Alpha Vantage
 */
export async function getHistoricalDataFromAlphaVantage(
  symbol: string = "XAUUSD",
  interval: "1min" | "5min" | "15min" | "30min" | "60min" | "daily" = "15min",
  outputsize: "compact" | "full" = "compact"
): Promise<HistoricalPriceData[]> {
  const config = getAPIConfig();
  if (!config.alphaVantage.apiKey) {
    // Silent - no API key
    return [];
  }

  try {
    const url = new URL(config.alphaVantage.baseUrl);
    url.searchParams.set("function", "TIME_SERIES_INTRADAY");
    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("outputsize", outputsize);
    url.searchParams.set("apikey", config.alphaVantage.apiKey);

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`Alpha Vantage error: ${response.status}`);
    }

    const data = await response.json();

    // Parse Alpha Vantage response
    const timeSeriesKey = `Time Series (${interval})`;
    if (!data[timeSeriesKey]) {
      return [];
    }

    interface TimeSeriesValue {
      "1. open": string;
      "2. high": string;
      "3. low": string;
      "4. close": string;
      "5. volume": string;
    }
    const timeSeries = data[timeSeriesKey] as Record<string, TimeSeriesValue>;
    const historicalData: HistoricalPriceData[] = [];

    for (const [timestamp, values] of Object.entries(timeSeries)) {
      const priceData = values as TimeSeriesValue;
      historicalData.push({
        timestamp: new Date(timestamp),
        open: parseFloat(priceData["1. open"]),
        high: parseFloat(priceData["2. high"]),
        low: parseFloat(priceData["3. low"]),
        close: parseFloat(priceData["4. close"]),
        volume: parseFloat(priceData["5. volume"]),
      });
    }

    // Sort by timestamp (oldest first)
    return historicalData.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  } catch (error) {
    // Silent error
    return [];
  }
}

/**
 * تحويل HistoricalPriceData إلى CandleData
 */
export function historicalToCandleData(
  historical: HistoricalPriceData
): CandleData {
  return {
    time: historical.timestamp.toISOString(),
    fullDate: historical.timestamp.getTime(),
    open: historical.open,
    high: historical.high,
    low: historical.low,
    close: historical.close,
    volume: historical.volume,
    price: historical.close,
    isRecent: false,
  };
}

/**
 * الحصول على البيانات التاريخية من Binance Futures REST API (مجاني - لا يحتاج API key)
 */
export async function getHistoricalDataFromBinanceFutures(
  symbol: string = "XAUUSDT",
  interval: "1min" | "5min" | "15min" | "30min" | "60min" | "daily" = "15min",
  limit: number = 100
): Promise<HistoricalPriceData[]> {
  const config = getAPIConfig();

  try {
    // Map interval to Binance format
    const intervalMap: Record<string, string> = {
      "1min": "1m",
      "5min": "5m",
      "15min": "15m",
      "30min": "30m",
      "60min": "1h",
      daily: "1d",
    };

    const binanceInterval = intervalMap[interval] || "15m";
    const url = `${config.binance.futuresApiUrl}/klines?symbol=${symbol}&interval=${binanceInterval}&limit=${limit}`;

    // Silent fetch

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      // Silent error
      throw new Error(
        `Binance Futures API error: ${response.status} - ${errorText}`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      // Silent error
      return [];
    }

    // Silent success

    // Binance klines format: [openTime, open, high, low, close, volume, ...]
    const historicalData: HistoricalPriceData[] = data.map(
      (kline: (string | number)[]) => ({
        timestamp: new Date(Number(kline[0])),
        open: parseFloat(String(kline[1])),
        high: parseFloat(String(kline[2])),
        low: parseFloat(String(kline[3])),
        close: parseFloat(String(kline[4])),
        volume: parseFloat(String(kline[5])),
      })
    );

    // Sort by timestamp (oldest first)
    return historicalData.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime()
    );
  } catch (error) {
    // Silent error
    return [];
  }
}

/**
 * الحصول على البيانات التاريخية - بدون fallback للبيانات الوهمية
 * يحاول Binance Futures أولاً (مجاني)، ثم Alpha Vantage كبديل
 */
export async function getHistoricalData(
  interval: "1min" | "5min" | "15min" | "30min" | "60min" | "daily" = "15min"
): Promise<HistoricalPriceData[]> {
  // Try Binance Futures REST API first (no API key needed - FREE)
  let data = await getHistoricalDataFromBinanceFutures(
    "XAUUSDT",
    interval,
    100
  );

  if (data.length > 0) {
    console.log(`✅ Fetched ${data.length} candles from Binance Futures`);
    return data;
  }

  // Fallback to Alpha Vantage if Binance fails (requires API key)
  data = await getHistoricalDataFromAlphaVantage("XAUUSD", interval);

  if (data.length > 0) {
    console.log(`✅ Fetched ${data.length} candles from Alpha Vantage`);
  }

  // Return empty array if no real data - NO MOCK FALLBACK
  return data;
}

// ============================================================================
// Economic Data (FRED)
// ============================================================================

/**
 * الحصول على بيانات الفيدرالي من FRED
 */
export async function getFedFundsRate(): Promise<EconomicData | null> {
  const config = getAPIConfig();
  if (!config.fred.apiKey) {
    // Silent - no API key
    return null;
  }

  try {
    const url = new URL(`${config.fred.baseUrl}/series/observations`);
    url.searchParams.set("series_id", "FEDFUNDS");
    url.searchParams.set("api_key", config.fred.apiKey);
    url.searchParams.set("file_type", "json");
    url.searchParams.set("sort_order", "desc");
    url.searchParams.set("limit", "2");

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`FRED API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.observations || data.observations.length < 2) {
      return null;
    }

    const latest = data.observations[0];
    const previous = data.observations[1];

    const value = parseFloat(latest.value);
    const prevValue = parseFloat(previous.value);
    const change = value - prevValue;
    const changePercent = prevValue !== 0 ? (change / prevValue) * 100 : 0;

    return {
      indicator: "Federal Funds Rate",
      value,
      unit: "%",
      date: new Date(latest.date),
      change,
      changePercent,
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

/**
 * الحصول على بيانات التضخم (CPI) من FRED
 */
export async function getInflationData(): Promise<EconomicData | null> {
  const config = getAPIConfig();
  if (!config.fred.apiKey) {
    return null;
  }

  try {
    const url = new URL(`${config.fred.baseUrl}/series/observations`);
    url.searchParams.set("series_id", "CPIAUCSL");
    url.searchParams.set("api_key", config.fred.apiKey);
    url.searchParams.set("file_type", "json");
    url.searchParams.set("sort_order", "desc");
    url.searchParams.set("limit", "2");

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!data.observations || data.observations.length < 2) {
      return null;
    }

    const latest = data.observations[0];
    const previous = data.observations[1];

    const value = parseFloat(latest.value);
    const prevValue = parseFloat(previous.value);
    const change = value - prevValue;
    const changePercent = prevValue !== 0 ? (change / prevValue) * 100 : 0;

    return {
      indicator: "Consumer Price Index",
      value,
      unit: "Index",
      date: new Date(latest.date),
      change,
      changePercent,
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

// ============================================================================
// Sentiment Data (Social Media)
// ============================================================================

/**
 * الحصول على بيانات المشاعر من Twitter
 */
export async function getTwitterSentiment(
  query: string = 'gold OR "gold price" OR "precious metals"',
  maxResults: number = 100
): Promise<SentimentData | null> {
  const config = getAPIConfig();
  if (!config.twitter.bearerToken) {
    // Silent - no API key
    return null;
  }

  try {
    const url = new URL(`${config.twitter.baseUrl}/tweets/search/recent`);
    url.searchParams.set("query", query);
    url.searchParams.set("max_results", maxResults.toString());
    url.searchParams.set("tweet.fields", "created_at,public_metrics");

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${config.twitter.bearerToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data || data.data.length === 0) {
      return null;
    }

    // Simple sentiment analysis (in production, use NLP API)
    interface TwitterTweet {
      text?: string;
      id?: string;
    }
    const tweets = data.data as TwitterTweet[];
    let positiveCount = 0;
    let negativeCount = 0;

    tweets.forEach((tweet) => {
      const text = (tweet.text || "").toLowerCase();
      if (
        text.includes("up") ||
        text.includes("rise") ||
        text.includes("bull")
      ) {
        positiveCount++;
      } else if (
        text.includes("down") ||
        text.includes("fall") ||
        text.includes("bear")
      ) {
        negativeCount++;
      }
    });

    const total = tweets.length;
    const sentiment =
      total > 0
        ? Math.round(((positiveCount - negativeCount) / total + 1) * 50)
        : 50;

    return {
      source: "Twitter",
      sentiment,
      volume: total,
      timestamp: new Date(),
    };
  } catch (error) {
    // Silent error
    return null;
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * تصنيف الأخبار حسب الفئة
 */
function categorizeNews(
  title: string,
  description: string
): NewsArticle["category"] {
  const text = `${title} ${description}`.toLowerCase();

  if (
    text.includes("fed") ||
    text.includes("federal") ||
    text.includes("interest rate")
  ) {
    return "fed";
  }
  if (
    text.includes("war") ||
    text.includes("geopolitical") ||
    text.includes("tension")
  ) {
    return "geopolitical";
  }
  if (
    text.includes("dollar") ||
    text.includes("usd") ||
    text.includes("currency")
  ) {
    return "usd";
  }
  if (
    text.includes("market") ||
    text.includes("stock") ||
    text.includes("s&p")
  ) {
    return "markets";
  }
  return "gold";
}

/**
 * تحليل المشاعر من النص
 */
function analyzeSentiment(
  title: string,
  description: string
): NewsArticle["sentiment"] {
  const text = `${title} ${description}`.toLowerCase();

  const bullishWords = [
    "rise",
    "surge",
    "increase",
    "gain",
    "up",
    "ارتفاع",
    "صعود",
    "زيادة",
  ];
  const bearishWords = [
    "fall",
    "drop",
    "decline",
    "loss",
    "down",
    "انخفاض",
    "هبوط",
    "تراجع",
  ];

  const bullishCount = bullishWords.filter((word) =>
    text.includes(word)
  ).length;
  const bearishCount = bearishWords.filter((word) =>
    text.includes(word)
  ).length;

  if (bullishCount > bearishCount) return "bullish";
  if (bearishCount > bullishCount) return "bearish";
  return "neutral";
}

/**
 * تقدير تأثير الخبر
 */
function estimateImpact(
  title: string,
  description: string
): NewsArticle["impact"] {
  const text = `${title} ${description}`.toLowerCase();

  const highImpactWords = [
    "fed",
    "federal",
    "crisis",
    "war",
    "emergency",
    "breaking",
  ];
  const mediumImpactWords = ["announcement", "report", "data", "meeting"];

  if (highImpactWords.some((word) => text.includes(word))) {
    return "high";
  }
  if (mediumImpactWords.some((word) => text.includes(word))) {
    return "medium";
  }
  return "low";
}

// ============================================================================
// Unified Data Fetching
// ============================================================================

/**
 * جلب جميع البيانات في مرة واحدة
 */
export interface UnifiedMarketData {
  goldPrice: GoldPriceData | null;
  news: NewsArticle[];
  historicalData: HistoricalPriceData[];
  fedRate: EconomicData | null;
  inflation: EconomicData | null;
  twitterSentiment: SentimentData | null;
}

export async function fetchAllMarketData(): Promise<UnifiedMarketData> {
  // Fetch all data in parallel
  const [
    goldPrice,
    news,
    historicalData,
    fedRate,
    inflation,
    twitterSentiment,
  ] = await Promise.all([
    getGoldPrice(),
    getNews(),
    getHistoricalData("15min"),
    getFedFundsRate(),
    getInflationData(),
    getTwitterSentiment(),
  ]);

  return {
    goldPrice,
    news,
    historicalData,
    fedRate,
    inflation,
    twitterSentiment,
  };
}

// ============================================================================
// Caching Layer
// ============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  ttl: number; // Time to live in milliseconds
}

const cache = new Map<string, CacheEntry<unknown>>();

/**
 * Cache helper function
 */
export function getCachedData<T>(key: string, ttl: number = 60000): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  const age = Date.now() - entry.timestamp.getTime();
  if (age > ttl) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
}

export function setCachedData<T>(
  key: string,
  data: T,
  ttl: number = 60000
): void {
  cache.set(key, {
    data,
    timestamp: new Date(),
    ttl,
  });
}

/**
 * Cached version of getGoldPrice
 */
export async function getGoldPriceCached(): Promise<GoldPriceData | null> {
  const cacheKey = "gold-price";
  const cached = getCachedData<GoldPriceData>(cacheKey, 60000); // 1 minute cache

  if (cached) {
    return cached;
  }

  const price = await getGoldPrice();
  if (price) {
    setCachedData(cacheKey, price, 60000);
  }

  return price;
}

/**
 * Cached version of getNews
 */
export async function getNewsCached(forceRefresh: boolean = false): Promise<NewsArticle[]> {
  const cacheKey = "news";
  
  // If force refresh, skip cache
  if (!forceRefresh) {
    const cached = getCachedData<NewsArticle[]>(cacheKey, 30000); // 30 seconds cache for real-time updates
    if (cached) {
      return cached;
    }
  }

  const news = await getNews();
  if (news.length > 0) {
    setCachedData(cacheKey, news, 30000);
  }

  return news;
}
