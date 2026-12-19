/**
 * Alpha Vantage API Provider
 * مزود Alpha Vantage
 * 
 * API Source: Alpha Vantage
 * Official Documentation: https://www.alphavantage.co/documentation
 * Base URL: https://www.alphavantage.co/query
 * 
 * Features:
 * - Free tier available (5 API calls/minute, 500 calls/day)
 * - Historical market data
 * - Technical indicators (50+)
 * - Forex, Crypto, Stocks data
 * 
 * Get API Key: https://www.alphavantage.co/support/#api-key
 * Pricing: https://www.alphavantage.co/premium
 * 
 * Website: https://www.alphavantage.co
 */

import { BaseAPIProvider, APITestResult, APIEndpoint } from './BaseAPIProvider';

export class AlphaVantageAPI extends BaseAPIProvider {
  constructor() {
    super(
      'alphavantage',
      'Alpha Vantage',
      'ألفا فانتج',
      'Free historical market data and indicators',
      'بيانات السوق التاريخية والمؤشرات مجاناً',
      'market',
      'BarChart3',
      '#10B981',
      'https://www.alphavantage.co',
      'https://www.alphavantage.co/documentation',
      [
        'Free tier available',
        'Historical data',
        'Technical indicators',
        'Forex data',
      ],
      [
        'طبقة مجانية متاحة',
        'بيانات تاريخية',
        'مؤشرات فنية',
        'بيانات فوركس',
      ],
      true,
      'https://www.alphavantage.co/premium',
      // Multiple endpoints available with one API key
      [
        {
          id: 'stocks',
          name: 'Stock Market API',
          nameAr: 'بيانات الأسهم',
          description: 'Real-time and historical stock data',
          descriptionAr: 'بيانات الأسهم الحية والتاريخية',
          enabled: true,
        },
        {
          id: 'forex',
          name: 'Forex API',
          nameAr: 'بيانات الفوركس',
          description: 'Currency exchange rates including XAUUSD',
          descriptionAr: 'أسعار العملات بما فيها XAUUSD',
          enabled: true,
        },
        {
          id: 'crypto',
          name: 'Crypto API',
          nameAr: 'العملات الرقمية',
          description: 'Cryptocurrency prices and data',
          descriptionAr: 'أسعار وبيانات العملات الرقمية',
          enabled: true,
        },
        {
          id: 'indicators',
          name: 'Technical Indicators',
          nameAr: 'المؤشرات الفنية',
          description: '50+ technical indicators (RSI, MACD, etc.)',
          descriptionAr: '+50 مؤشر فني (RSI, MACD, الخ)',
          enabled: true,
        },
        {
          id: 'economics',
          name: 'Economic Indicators',
          nameAr: 'المؤشرات الاقتصادية',
          description: 'GDP, inflation, interest rates',
          descriptionAr: 'الناتج المحلي، التضخم، الفوائد',
          enabled: true,
        },
        {
          id: 'news',
          name: 'News & Sentiment',
          nameAr: 'الأخبار والمشاعر',
          description: 'Market news with sentiment analysis',
          descriptionAr: 'أخبار السوق مع تحليل المشاعر',
          enabled: true,
        },
      ]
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
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=SPY&apikey=${this.config.apiKey}`
      );

      const latency = Date.now() - startTime;
      const data = await response.json();

      if (data['Error Message']) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          data['Error Message']
        );
      }

      if (data['Note']) {
        this.setStatus('rate_limited');
        return this.createTestResult(
          false,
          latency,
          'Rate limited',
          'تم تجاوز الحد المسموح',
          data['Note']
        );
      }

      if (data['Global Quote']) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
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
    const url = `https://www.alphavantage.co/query${endpoint}${separator}apikey=${this.config.apiKey}`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Alpha Vantage API error: ${response.status}`);
    }

    return response.json();
  }
}


