/**
 * Polygon.io API Provider
 * مزود Polygon للأسعار
 * 
 * API Source: Polygon.io
 * Official Documentation: https://polygon.io/docs
 * Base URL: https://api.polygon.io
 * 
 * Features:
 * - Real-time WebSocket data
 * - Historical OHLCV data
 * - Forex, Crypto, Stocks
 * - News aggregation
 * 
 * Get API Key: https://polygon.io/dashboard/signup
 * Pricing: https://polygon.io/pricing
 * Free tier: 5 API calls/minute
 * 
 * Website: https://polygon.io
 */

import { BaseAPIProvider, APITestResult, SetupStep } from './BaseAPIProvider';

export class PolygonAPI extends BaseAPIProvider {
  constructor() {
    super(
      'polygon',
      'Polygon.io',
      'بوليجون',
      'Real-time and historical market data',
      'بيانات السوق الحية والتاريخية',
      'market',
      'TrendingUp',
      '#8B5CF6',
      'https://polygon.io',
      'https://polygon.io/docs',
      [
        'Real-time WebSocket data',
        'Historical OHLCV',
        'Forex and Crypto',
        'News aggregation',
      ],
      [
        'بيانات WebSocket حية',
        'بيانات OHLCV تاريخية',
        'فوركس وعملات رقمية',
        'تجميع الأخبار',
      ],
      true,
      'https://polygon.io/pricing'
    );
  }

  protected getSetupSteps(): SetupStep[] {
    return [
      {
        step: 1,
        title: 'Create Polygon account',
        titleAr: 'أنشئ حساب Polygon',
        description: 'Sign up at polygon.io',
        descriptionAr: 'سجّل في polygon.io',
        link: 'https://polygon.io/dashboard/signup',
      },
      {
        step: 2,
        title: 'Choose a plan',
        titleAr: 'اختر خطة',
        description: 'Free tier available (5 API calls/min)',
        descriptionAr: 'خطة مجانية متاحة (5 طلبات/دقيقة)',
        link: 'https://polygon.io/pricing',
      },
      {
        step: 3,
        title: 'Get API Key',
        titleAr: 'احصل على مفتاح API',
        description: 'Find key in Dashboard > API Keys',
        descriptionAr: 'ابحث عن المفتاح في Dashboard > API Keys',
        link: 'https://polygon.io/dashboard/api-keys',
      },
      {
        step: 4,
        title: 'Paste key here',
        titleAr: 'الصق المفتاح هنا',
        description: 'Supports: Forex, Crypto, Stocks',
        descriptionAr: 'يدعم: فوركس، كريبتو، أسهم',
      },
    ];
  }

  async testConnection(): Promise<APITestResult> {
    if (!this.config.apiKey) {
      return this.createTestResult(
        false,
        0,
        'API key not configured',
        'مفتاح API غير مُعَد'
      );
    }

    const startTime = Date.now();

    try {
      const response = await fetch(
        `https://api.polygon.io/v2/aggs/ticker/C:XAUUSD/prev?apiKey=${this.config.apiKey}`
      );

      const latency = Date.now() - startTime;

      if (response.ok) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      } else if (response.status === 401 || response.status === 403) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          'Authentication failed'
        );
      } else if (response.status === 429) {
        this.setStatus('rate_limited');
        return this.createTestResult(
          false,
          latency,
          'Rate limited',
          'تم تجاوز الحد المسموح',
          'Too many requests'
        );
      } else {
        return this.createTestResult(
          false,
          latency,
          `Error: ${response.status}`,
          `خطأ: ${response.status}`,
          await response.text()
        );
      }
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

  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!this.config.apiKey) {
      throw new Error('API key not configured');
    }

    const separator = endpoint.includes('?') ? '&' : '?';
    const url = `https://api.polygon.io${endpoint}${separator}apiKey=${this.config.apiKey}`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Polygon API error: ${response.status}`);
    }

    return response.json();
  }

  async getGoldPrice(): Promise<{ price: number; change: number; changePercent: number }> {
    const data = await this.makeRequest<any>('/v2/aggs/ticker/C:XAUUSD/prev');
    const result = data.results?.[0];
    
    if (!result) {
      throw new Error('No price data available');
    }

    return {
      price: result.c,
      change: result.c - result.o,
      changePercent: ((result.c - result.o) / result.o) * 100,
    };
  }

  async getCandles(
    ticker: string = 'C:XAUUSD',
    timeframe: string = 'hour',
    from: string,
    to: string
  ): Promise<any[]> {
    const data = await this.makeRequest<any>(
      `/v2/aggs/ticker/${ticker}/range/1/${timeframe}/${from}/${to}`
    );
    return data.results || [];
  }
}

