/**
 * Mining Stocks API Provider
 * مزود بيانات أسهم شركات التعدين
 * 
 * الغرض: مراقبة أسهم المناجم كمؤشر سابق لحركة الذهب
 * 
 * API Source: RapidAPI - Yahoo Finance API
 * Official Documentation: https://rapidapi.com/apidojo/api/yahoo-finance1
 * Base URL: https://yahoo-finance1.p.rapidapi.com
 * Endpoint: /market/v2/get-quotes
 * 
 * Required Headers:
 * - X-RapidAPI-Key: Your RapidAPI key
 * - X-RapidAPI-Host: yahoo-finance1.p.rapidapi.com
 * 
 * Note: This API requires a RapidAPI subscription key.
 * Get your key from: https://rapidapi.com/apidojo/api/yahoo-finance1/pricing
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

// Mining ETFs and major gold miners
export const MINING_SYMBOLS = {
  etfs: {
    GDX: 'VanEck Gold Miners ETF',
    GDXJ: 'VanEck Junior Gold Miners ETF',
    RING: 'iShares MSCI Global Gold Miners ETF',
  },
  majors: {
    NEM: 'Newmont Corporation',
    GOLD: 'Barrick Gold Corporation',
    FNV: 'Franco-Nevada Corporation',
    WPM: 'Wheaton Precious Metals',
    AEM: 'Agnico Eagle Mines',
    KGC: 'Kinross Gold Corporation',
  },
};

export class MiningStocksAPI extends BaseAPIProvider {
  constructor() {
    super(
      'miningstocks',
      'Mining Stocks',
      'أسهم المناجم',
      'Gold mining ETFs and company stocks for leading indicators',
      'صناديق ومناجم الذهب كمؤشرات سابقة',
      'market',
      'Mountain',
      '#8B4513',
      'https://finance.yahoo.com',
      'https://rapidapi.com/apidojo/api/yahoo-finance1',
      [
        'GDX/GDXJ ETF prices',
        'Major miners: Newmont, Barrick',
        'Mining stocks vs gold correlation',
        'Leading indicator analysis',
      ],
      [
        'أسعار صناديق GDX/GDXJ',
        'كبار المناجم: نيومونت، باريك',
        'ارتباط أسهم المناجم بالذهب',
        'تحليل المؤشرات السابقة',
      ],
      true,
      'https://rapidapi.com/apidojo/api/yahoo-finance1/pricing'
    );
  }

  /**
   * Test connection to Yahoo Finance API via RapidAPI
   * Tests with GDX (Gold Miners ETF) symbol
   * 
   * @returns APITestResult with connection status and latency
   */
  async testConnection(): Promise<APITestResult> {
    if (!this.config.apiKey) {
      return this.createTestResult(
        false,
        0,
        'RapidAPI key not configured. Get your key from: https://rapidapi.com/apidojo/api/yahoo-finance1',
        'مفتاح RapidAPI غير مُعَد. احصل على المفتاح من: https://rapidapi.com/apidojo/api/yahoo-finance1'
      );
    }

    const startTime = Date.now();

    try {
      // Test endpoint: /market/v2/get-quotes
      // This is the correct endpoint for Yahoo Finance via RapidAPI
      // Documentation: https://rapidapi.com/apidojo/api/yahoo-finance1
      const response = await fetch(
        'https://yahoo-finance1.p.rapidapi.com/market/v2/get-quotes?symbols=GDX',
        {
          headers: {
            'X-RapidAPI-Key': this.config.apiKey,
            'X-RapidAPI-Host': 'yahoo-finance1.p.rapidapi.com',
          },
        }
      );

      const latency = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        const price = data?.quoteResponse?.result?.[0]?.regularMarketPrice;
        if (price) {
          return this.createTestResult(
            true,
            latency,
            `Connected - GDX: $${price.toFixed(2)}`,
            `متصل - GDX: $${price.toFixed(2)}`
          );
        }
      }

      if (response.status === 401 || response.status === 403) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key. Please check your RapidAPI key at: https://rapidapi.com/apidojo/api/yahoo-finance1',
          'مفتاح API غير صالح. يرجى التحقق من مفتاح RapidAPI'
        );
      }

      if (response.status === 429) {
        return this.createTestResult(
          false,
          latency,
          'Rate limit exceeded. Please upgrade your RapidAPI plan.',
          'تم تجاوز الحد المسموح. يرجى ترقية خطة RapidAPI'
        );
      }

      return this.createTestResult(
        false,
        latency,
        `API Error: ${response.status}. Check RapidAPI status: https://rapidapi.com/apidojo/api/yahoo-finance1`,
        `خطأ في API: ${response.status}. تحقق من حالة RapidAPI`
      );
    } catch (error) {
      return this.createTestResult(
        false,
        Date.now() - startTime,
        'Connection failed',
        'فشل الاتصال',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  /**
   * Make a request to Yahoo Finance API via RapidAPI
   * 
   * @param endpoint - API endpoint (e.g., '/market/v2/get-quotes?symbols=GDX')
   * @param options - Additional fetch options
   * @returns Parsed JSON response
   * @throws Error if API key is missing or request fails
   * 
   * Base URL: https://yahoo-finance1.p.rapidapi.com
   * Documentation: https://rapidapi.com/apidojo/api/yahoo-finance1
   */
  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!this.config.apiKey) {
      throw new Error(
        'RapidAPI key not configured. Get your key from: https://rapidapi.com/apidojo/api/yahoo-finance1'
      );
    }

    // Ensure endpoint starts with /
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `https://yahoo-finance1.p.rapidapi.com${normalizedEndpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'X-RapidAPI-Key': this.config.apiKey,
        'X-RapidAPI-Host': 'yahoo-finance1.p.rapidapi.com',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      let errorMessage = `Mining Stocks API error: ${response.status}`;
      if (response.status === 401 || response.status === 403) {
        errorMessage += '. Invalid API key. Check: https://rapidapi.com/apidojo/api/yahoo-finance1';
      } else if (response.status === 429) {
        errorMessage += '. Rate limit exceeded. Upgrade your plan.';
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Get GDX (main gold miners ETF) data
  async getGDX(): Promise<{
    price: number;
    change: number;
    changePercent: number;
    volume: number;
    avgVolume: number;
    fiftyTwoWeekHigh: number;
    fiftyTwoWeekLow: number;
  }> {
    const data = await this.makeRequest<any>('/market/v2/get-quotes?symbols=GDX');
    const quote = data?.quoteResponse?.result?.[0];

    if (!quote) {
      throw new Error('No GDX data available');
    }

    return {
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      volume: quote.regularMarketVolume,
      avgVolume: quote.averageDailyVolume3Month,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow,
    };
  }

  // Get all mining ETFs
  async getMiningETFs(): Promise<Array<{
    symbol: string;
    name: string;
    price: number;
    changePercent: number;
    volume: number;
  }>> {
    const symbols = Object.keys(MINING_SYMBOLS.etfs).join(',');
    const data = await this.makeRequest<any>(`/market/v2/get-quotes?symbols=${symbols}`);
    const results = data?.quoteResponse?.result || [];

    return results.map((quote: any) => ({
      symbol: quote.symbol,
      name: MINING_SYMBOLS.etfs[quote.symbol as keyof typeof MINING_SYMBOLS.etfs] || quote.shortName,
      price: quote.regularMarketPrice,
      changePercent: quote.regularMarketChangePercent,
      volume: quote.regularMarketVolume,
    }));
  }

  // Get major gold mining companies
  async getMajorMiners(): Promise<Array<{
    symbol: string;
    name: string;
    price: number;
    changePercent: number;
    marketCap: number;
    peRatio: number | null;
  }>> {
    const symbols = Object.keys(MINING_SYMBOLS.majors).join(',');
    const data = await this.makeRequest<any>(`/market/v2/get-quotes?symbols=${symbols}`);
    const results = data?.quoteResponse?.result || [];

    return results.map((quote: any) => ({
      symbol: quote.symbol,
      name: MINING_SYMBOLS.majors[quote.symbol as keyof typeof MINING_SYMBOLS.majors] || quote.shortName,
      price: quote.regularMarketPrice,
      changePercent: quote.regularMarketChangePercent,
      marketCap: quote.marketCap,
      peRatio: quote.trailingPE || null,
    }));
  }

  // Calculate GDX/Gold ratio (leading indicator)
  async getGDXGoldRatio(goldPrice: number): Promise<{
    ratio: number;
    interpretation: 'miners_leading' | 'miners_lagging' | 'neutral';
    signal: 'bullish' | 'bearish' | 'neutral';
    description: string;
    descriptionAr: string;
  }> {
    const gdx = await this.getGDX();
    const ratio = gdx.price / goldPrice * 100;

    // Historical average GDX/Gold ratio is around 1.2-1.5%
    let interpretation: 'miners_leading' | 'miners_lagging' | 'neutral';
    let signal: 'bullish' | 'bearish' | 'neutral';
    let description: string;
    let descriptionAr: string;

    if (ratio > 1.5) {
      interpretation = 'miners_leading';
      signal = 'bullish';
      description = 'Miners outperforming gold - bullish signal';
      descriptionAr = 'المناجم تتفوق على الذهب - إشارة صعودية';
    } else if (ratio < 1.0) {
      interpretation = 'miners_lagging';
      signal = 'bearish';
      description = 'Miners underperforming gold - bearish signal';
      descriptionAr = 'المناجم متأخرة عن الذهب - إشارة هبوطية';
    } else {
      interpretation = 'neutral';
      signal = 'neutral';
      description = 'Normal ratio - no clear signal';
      descriptionAr = 'نسبة طبيعية - لا إشارة واضحة';
    }

    return { ratio, interpretation, signal, description, descriptionAr };
  }

  // Get mining sector momentum
  async getSectorMomentum(): Promise<{
    gdxChange: number;
    gdxjChange: number;
    avgMinerChange: number;
    momentum: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
    volumeSignal: 'high' | 'normal' | 'low';
  }> {
    const [etfs, miners] = await Promise.all([
      this.getMiningETFs(),
      this.getMajorMiners(),
    ]);

    const gdx = etfs.find(e => e.symbol === 'GDX');
    const gdxj = etfs.find(e => e.symbol === 'GDXJ');
    
    const avgMinerChange = miners.reduce((sum, m) => sum + m.changePercent, 0) / miners.length;
    const gdxChange = gdx?.changePercent || 0;
    const gdxjChange = gdxj?.changePercent || 0;

    // Determine momentum
    let momentum: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
    const avgChange = (gdxChange + gdxjChange + avgMinerChange) / 3;
    
    if (avgChange > 3) momentum = 'strong_bullish';
    else if (avgChange > 1) momentum = 'bullish';
    else if (avgChange > -1) momentum = 'neutral';
    else if (avgChange > -3) momentum = 'bearish';
    else momentum = 'strong_bearish';

    // Volume signal
    const gdxVolume = gdx?.volume || 0;
    const avgVolume = 50000000; // Approximate average
    let volumeSignal: 'high' | 'normal' | 'low';
    if (gdxVolume > avgVolume * 1.5) volumeSignal = 'high';
    else if (gdxVolume < avgVolume * 0.5) volumeSignal = 'low';
    else volumeSignal = 'normal';

    return {
      gdxChange,
      gdxjChange,
      avgMinerChange,
      momentum,
      volumeSignal,
    };
  }
}









