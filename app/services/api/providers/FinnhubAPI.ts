/**
 * Finnhub API Provider
 * مزود Finnhub
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class FinnhubAPI extends BaseAPIProvider {
  constructor() {
    super(
      'finnhub',
      'Finnhub',
      'فينهب',
      'Stock market data, news, and fundamentals',
      'بيانات سوق الأسهم والأخبار والأساسيات',
      'market',
      'LineChart',
      '#F59E0B',
      'https://finnhub.io',
      'https://finnhub.io/docs/api',
      [
        'Real-time quotes',
        'Company news',
        'Earnings calendar',
        'Free tier available',
      ],
      [
        'أسعار فورية',
        'أخبار الشركات',
        'تقويم الأرباح',
        'طبقة مجانية متاحة',
      ],
      true,
      'https://finnhub.io/pricing'
    );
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
        `https://finnhub.io/api/v1/quote?symbol=SPY&token=${this.config.apiKey}`
      );

      const latency = Date.now() - startTime;
      const data = await response.json();

      if (data.c) {  // Current price exists
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      }

      if (data.error) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          data.error
        );
      }

      return this.createTestResult(
        false,
        latency,
        'Unknown response',
        'رد غير معروف'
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

  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!this.config.apiKey) {
      throw new Error('API key not configured');
    }

    const separator = endpoint.includes('?') ? '&' : '?';
    const url = `https://finnhub.io/api/v1${endpoint}${separator}token=${this.config.apiKey}`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Finnhub API error: ${response.status}`);
    }

    return response.json();
  }

  async getQuote(symbol: string): Promise<any> {
    return this.makeRequest<any>(`/quote?symbol=${symbol}`);
  }

  async getNews(category: string = 'general'): Promise<any[]> {
    return this.makeRequest<any[]>(`/news?category=${category}`);
  }
}
















