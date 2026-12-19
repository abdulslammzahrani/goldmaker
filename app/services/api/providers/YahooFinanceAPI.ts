/**
 * Yahoo Finance API Provider
 * مزود Yahoo Finance للأسهم
 * 
 * الغرض: S&P 500 Correlation + ERP Calculation + VIX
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
 * 
 * This is the same API used by MiningStocksAPI - both use Yahoo Finance via RapidAPI
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class YahooFinanceAPI extends BaseAPIProvider {
  private rapidApiKey: string = '';

  constructor() {
    super(
      'yahoofinance',
      'Yahoo Finance',
      'ياهو فايننس',
      'S&P 500, VIX, and equity data for correlation analysis',
      'بيانات S&P 500 وVIX والأسهم لتحليل الارتباط',
      'market',
      'BarChart2',
      '#6001D2',
      'https://finance.yahoo.com',
      'https://rapidapi.com/apidojo/api/yahoo-finance1',
      [
        'S&P 500 real-time prices',
        'VIX volatility index',
        'Market correlation data',
        'Equity Risk Premium inputs',
      ],
      [
        'أسعار S&P 500 الفورية',
        'مؤشر التقلب VIX',
        'بيانات ارتباط السوق',
        'مدخلات علاوة مخاطر الأسهم',
      ],
      true,
      'https://rapidapi.com/apidojo/api/yahoo-finance1/pricing'
    );
  }

  configure(config: Partial<{ apiKey?: string; rapidApiKey?: string }>): void {
    super.configure(config);
    if (config.rapidApiKey) {
      this.rapidApiKey = config.rapidApiKey;
    }
    if (config.apiKey) {
      this.rapidApiKey = config.apiKey;
    }
  }

  /**
   * Test connection to Yahoo Finance API via RapidAPI
   * Tests with SPY (S&P 500 ETF) symbol
   * 
   * @returns APITestResult with connection status and latency
   */
  async testConnection(): Promise<APITestResult> {
    if (!this.rapidApiKey && !this.config.apiKey) {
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
        'https://yahoo-finance1.p.rapidapi.com/market/v2/get-quotes?symbols=SPY',
        {
          headers: {
            'X-RapidAPI-Key': this.rapidApiKey || this.config.apiKey || '',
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
            `Connected - SPY: $${price.toFixed(2)}`,
            `متصل - SPY: $${price.toFixed(2)}`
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
   * @param endpoint - API endpoint (e.g., '/market/v2/get-quotes?symbols=SPY')
   * @param options - Additional fetch options
   * @returns Parsed JSON response
   * @throws Error if API key is missing or request fails
   * 
   * Base URL: https://yahoo-finance1.p.rapidapi.com
   * Documentation: https://rapidapi.com/apidojo/api/yahoo-finance1
   */
  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const key = this.rapidApiKey || this.config.apiKey;
    if (!key) {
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
        'X-RapidAPI-Key': key,
        'X-RapidAPI-Host': 'yahoo-finance1.p.rapidapi.com',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      let errorMessage = `Yahoo Finance API error: ${response.status}`;
      if (response.status === 401 || response.status === 403) {
        errorMessage += '. Invalid API key. Check: https://rapidapi.com/apidojo/api/yahoo-finance1';
      } else if (response.status === 429) {
        errorMessage += '. Rate limit exceeded. Upgrade your plan.';
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  // Get S&P 500 data (using SPY ETF as proxy)
  async getSP500Data(): Promise<{
    price: number;
    change: number;
    changePercent: number;
    peRatio: number | null;
    volume: number;
  }> {
    const data = await this.makeRequest<any>('/market/v2/get-quotes?symbols=SPY');
    const quote = data?.quoteResponse?.result?.[0];

    if (!quote) {
      throw new Error('No S&P 500 data available');
    }

    return {
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      peRatio: quote.trailingPE || null,
      volume: quote.regularMarketVolume,
    };
  }

  // Get VIX data
  async getVIX(): Promise<{
    value: number;
    change: number;
    changePercent: number;
    level: 'low' | 'normal' | 'elevated' | 'high' | 'extreme';
  }> {
    const data = await this.makeRequest<any>('/market/v2/get-quotes?symbols=%5EVIX');
    const quote = data?.quoteResponse?.result?.[0];

    if (!quote) {
      throw new Error('No VIX data available');
    }

    const value = quote.regularMarketPrice;
    
    // VIX level interpretation
    let level: 'low' | 'normal' | 'elevated' | 'high' | 'extreme';
    if (value < 12) level = 'low';
    else if (value < 20) level = 'normal';
    else if (value < 30) level = 'elevated';
    else if (value < 40) level = 'high';
    else level = 'extreme';

    return {
      value,
      change: quote.regularMarketChange,
      changePercent: quote.regularMarketChangePercent,
      level,
    };
  }

  // Get multiple quotes for correlation
  async getCorrelationData(): Promise<{
    spy: number;
    vix: number;
    dxy: number | null;
    bonds10y: number | null;
  }> {
    const data = await this.makeRequest<any>(
      '/market/v2/get-quotes?symbols=SPY,%5EVIX,UUP,%5ETNX'
    );
    const results = data?.quoteResponse?.result || [];

    const findPrice = (symbol: string) => {
      const quote = results.find((r: any) => 
        r.symbol === symbol || r.symbol === symbol.replace('^', '')
      );
      return quote?.regularMarketPrice || null;
    };

    return {
      spy: findPrice('SPY') || 0,
      vix: findPrice('^VIX') || findPrice('VIX') || 0,
      dxy: findPrice('UUP'), // DXY proxy ETF
      bonds10y: findPrice('^TNX') || findPrice('TNX'),
    };
  }

  // Calculate Equity Risk Premium
  async calculateERP(): Promise<{
    erp: number;
    earningsYield: number;
    treasury10Y: number;
    interpretation: {
      riskAppetite: 'high' | 'neutral' | 'low';
      goldBias: 'bullish' | 'neutral' | 'bearish';
    };
  }> {
    const [spyData, bondData] = await Promise.all([
      this.getSP500Data(),
      this.makeRequest<any>('/market/v2/get-quotes?symbols=%5ETNX'),
    ]);

    const peRatio = spyData.peRatio || 20; // Default if not available
    const earningsYield = (1 / peRatio) * 100;
    const treasury10Y = bondData?.quoteResponse?.result?.[0]?.regularMarketPrice || 4.5;
    const erp = earningsYield - treasury10Y;

    let riskAppetite: 'high' | 'neutral' | 'low';
    let goldBias: 'bullish' | 'neutral' | 'bearish';

    if (erp > 4) {
      riskAppetite = 'low';
      goldBias = 'bullish';
    } else if (erp < 1) {
      riskAppetite = 'high';
      goldBias = 'bearish';
    } else {
      riskAppetite = 'neutral';
      goldBias = 'neutral';
    }

    return {
      erp,
      earningsYield,
      treasury10Y,
      interpretation: { riskAppetite, goldBias },
    };
  }

  // Get historical data for correlation calculation
  async getHistoricalPrices(
    symbol: string,
    range: string = '1mo',
    interval: string = '1d'
  ): Promise<Array<{
    date: Date;
    close: number;
    volume: number;
  }>> {
    const data = await this.makeRequest<any>(
      `/stock/v3/get-chart?symbol=${symbol}&range=${range}&interval=${interval}`
    );

    const timestamps = data?.chart?.result?.[0]?.timestamp || [];
    const closes = data?.chart?.result?.[0]?.indicators?.quote?.[0]?.close || [];
    const volumes = data?.chart?.result?.[0]?.indicators?.quote?.[0]?.volume || [];

    return timestamps.map((ts: number, i: number) => ({
      date: new Date(ts * 1000),
      close: closes[i],
      volume: volumes[i],
    }));
  }
}









