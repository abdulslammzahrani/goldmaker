/**
 * FRED API Provider
 * مزود البيانات الاقتصادية من الفيدرالي
 * 
 * API Source: Federal Reserve Economic Data (FRED)
 * Official Documentation: https://fred.stlouisfed.org/docs/api/fred
 * Base URL: https://api.stlouisfed.org/fred
 * 
 * Features:
 * - GDP, Inflation, Employment data
 * - Interest rates
 * - Money supply
 * - Historical economic data
 * 
 * Get API Key: https://fred.stlouisfed.org/docs/api/api_key.html
 * Free API - no cost for basic usage
 * 
 * Website: https://fred.stlouisfed.org
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class FREDProvider extends BaseAPIProvider {
  constructor() {
    super(
      'fred',
      'FRED (Federal Reserve)',
      'فريد (الفيدرالي)',
      'Economic data from Federal Reserve Bank of St. Louis',
      'البيانات الاقتصادية من بنك الاحتياطي الفيدرالي',
      'economic',
      'Building2',
      '#1E40AF',
      'https://fred.stlouisfed.org',
      'https://fred.stlouisfed.org/docs/api/fred',
      [
        'GDP, Inflation, Employment',
        'Interest rates',
        'Money supply',
        'Historical data',
      ],
      [
        'الناتج المحلي، التضخم، التوظيف',
        'أسعار الفائدة',
        'المعروض النقدي',
        'بيانات تاريخية',
      ],
      true,
      'https://fred.stlouisfed.org/docs/api/api_key.html'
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
        `https://api.stlouisfed.org/fred/series?series_id=DGS10&api_key=${this.config.apiKey}&file_type=json`
      );

      const latency = Date.now() - startTime;
      const data = await response.json();

      if (data.seriess) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      }

      if (data.error_message) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          data.error_message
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
    const url = `https://api.stlouisfed.org/fred${endpoint}${separator}api_key=${this.config.apiKey}&file_type=json`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`FRED API error: ${response.status}`);
    }

    return response.json();
  }

  // Common economic indicators
  async getSeriesData(seriesId: string): Promise<any> {
    return this.makeRequest<any>(`/series/observations?series_id=${seriesId}`);
  }

  async getVIX(): Promise<number | null> {
    const data = await this.getSeriesData('VIXCLS');
    const latest = data.observations?.[data.observations.length - 1];
    return latest ? parseFloat(latest.value) : null;
  }

  async getFedFundsRate(): Promise<number | null> {
    const data = await this.getSeriesData('FEDFUNDS');
    const latest = data.observations?.[data.observations.length - 1];
    return latest ? parseFloat(latest.value) : null;
  }

  async getDXY(): Promise<number | null> {
    const data = await this.getSeriesData('DTWEXBGS');
    const latest = data.observations?.[data.observations.length - 1];
    return latest ? parseFloat(latest.value) : null;
  }

  async getInflationRate(): Promise<number | null> {
    const data = await this.getSeriesData('CPIAUCSL');
    const observations = data.observations || [];
    if (observations.length >= 13) {
      const current = parseFloat(observations[observations.length - 1].value);
      const yearAgo = parseFloat(observations[observations.length - 13].value);
      return ((current - yearAgo) / yearAgo) * 100;
    }
    return null;
  }
}









