/**
 * NewsAPI Provider
 * مزود NewsAPI للأخبار
 * 
 * API Source: NewsAPI.org
 * Official Documentation: https://newsapi.org/docs
 * Base URL: https://newsapi.org/v2
 * 
 * Features:
 * - 100+ news sources
 * - Real-time news updates
 * - Search and filter capabilities
 * - Multiple languages support
 * 
 * Get API Key: https://newsapi.org/register
 * Pricing: https://newsapi.org/pricing
 * 
 * Website: https://newsapi.org
 * Note: Free tier has limitations (100 requests/day for development)
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class NewsAPIProvider extends BaseAPIProvider {
  constructor() {
    super(
      'newsapi',
      'NewsAPI',
      'NewsAPI',
      'Global news aggregation from thousands of sources',
      'تجميع الأخبار العالمية من آلاف المصادر',
      'news',
      'Newspaper',
      '#EF4444',
      'https://newsapi.org',
      'https://newsapi.org/docs',
      [
        '100+ sources',
        'Real-time news',
        'Search and filter',
        'Multiple languages',
      ],
      [
        '100+ مصدر',
        'أخبار فورية',
        'بحث وفلترة',
        'لغات متعددة',
      ],
      true,
      'https://newsapi.org/pricing'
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
        `https://newsapi.org/v2/top-headlines?country=us&pageSize=1&apiKey=${this.config.apiKey}`
      );

      const latency = Date.now() - startTime;
      const data = await response.json();

      if (data.status === 'ok') {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      }

      if (data.code === 'apiKeyInvalid') {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          data.message
        );
      }

      if (data.code === 'rateLimited') {
        this.setStatus('rate_limited');
        return this.createTestResult(
          false,
          latency,
          'Rate limited',
          'تم تجاوز الحد المسموح',
          data.message
        );
      }

      return this.createTestResult(
        false,
        latency,
        data.message || 'Unknown error',
        data.message || 'خطأ غير معروف'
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
    const url = `https://newsapi.org/v2${endpoint}${separator}apiKey=${this.config.apiKey}`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`NewsAPI error: ${response.status}`);
    }

    return response.json();
  }

  async searchNews(query: string, pageSize: number = 10): Promise<any[]> {
    const data = await this.makeRequest<any>(
      `/everything?q=${encodeURIComponent(query)}&pageSize=${pageSize}&sortBy=publishedAt`
    );
    return data.articles || [];
  }

  async getGoldNews(pageSize: number = 10): Promise<any[]> {
    return this.searchNews('gold price OR gold market OR XAUUSD', pageSize);
  }
}









