/**
 * Trading Economics API Provider
 * مزود Trading Economics للتقويم الاقتصادي
 * 
 * الغرض: Economic Calendar + Credit Spreads + FSI Components
 * 
 * API Source: Trading Economics
 * Official Documentation: https://docs.tradingeconomics.com
 * Base URL: https://api.tradingeconomics.com
 * 
 * Features:
 * - Economic calendar events
 * - Fed meetings and NFP data
 * - Credit spreads data
 * - Global economic indicators
 * 
 * Get API Key: https://tradingeconomics.com/api
 * Pricing: https://tradingeconomics.com/api
 * 
 * Website: https://tradingeconomics.com
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class TradingEconomicsAPI extends BaseAPIProvider {
  constructor() {
    super(
      'tradingeconomics',
      'Trading Economics',
      'ترايدينج إيكونوميكس',
      'Economic calendar, indicators, and credit spreads',
      'التقويم الاقتصادي والمؤشرات وفروقات الائتمان',
      'economic',
      'Calendar',
      '#2E7D32',
      'https://tradingeconomics.com',
      'https://docs.tradingeconomics.com',
      [
        'Economic calendar events',
        'Fed meetings and NFP',
        'Credit spreads data',
        'Global economic indicators',
      ],
      [
        'أحداث التقويم الاقتصادي',
        'اجتماعات الفيدرالي وNFP',
        'بيانات فروقات الائتمان',
        'المؤشرات الاقتصادية العالمية',
      ],
      true,
      'https://tradingeconomics.com/api'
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
        `https://api.tradingeconomics.com/calendar?c=${this.config.apiKey}&f=json`
      );

      const latency = Date.now() - startTime;

      if (response.ok) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      } else if (response.status === 401) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح'
        );
      } else {
        return this.createTestResult(
          false,
          latency,
          `Error: ${response.status}`,
          `خطأ: ${response.status}`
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
    const url = `https://api.tradingeconomics.com${endpoint}${separator}c=${this.config.apiKey}&f=json`;
    
    const response = await fetch(url, options);

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Trading Economics API error: ${response.status}`);
    }

    return response.json();
  }

  // Get upcoming economic events
  async getEconomicCalendar(country: string = 'united states'): Promise<Array<{
    date: string;
    event: string;
    country: string;
    importance: 'low' | 'medium' | 'high';
    actual?: number;
    forecast?: number;
    previous?: number;
    category: string;
  }>> {
    const data = await this.makeRequest<any[]>(`/calendar/country/${country}`);
    
    return data.map(event => ({
      date: event.Date,
      event: event.Event,
      country: event.Country,
      importance: this.mapImportance(event.Importance),
      actual: event.Actual,
      forecast: event.Forecast,
      previous: event.Previous,
      category: event.Category || 'General',
    }));
  }

  // Get Fed-related events specifically
  async getFedEvents(): Promise<Array<{
    date: string;
    event: string;
    importance: 'low' | 'medium' | 'high';
    forecast?: number;
    previous?: number;
  }>> {
    const calendar = await this.getEconomicCalendar('united states');
    
    const fedKeywords = [
      'fed', 'fomc', 'interest rate', 'powell', 'monetary policy',
      'federal reserve', 'rate decision'
    ];
    
    return calendar.filter(event => {
      const eventLower = event.event.toLowerCase();
      return fedKeywords.some(kw => eventLower.includes(kw));
    });
  }

  // Get indicators for FSI calculation
  async getFSIIndicators(): Promise<{
    tedSpread: number | null;
    creditSpread: number | null;
    yieldCurve: number | null;
  }> {
    try {
      // TED Spread (3-month LIBOR - 3-month T-Bill)
      const tedData = await this.makeRequest<any[]>('/indicator/united states/ted spread');
      
      // Credit Spread (BAA - AAA corporate bonds)
      const creditData = await this.makeRequest<any[]>('/indicator/united states/corporate spread');
      
      // Yield Curve (10Y - 2Y Treasury)
      const yieldData = await this.makeRequest<any[]>('/indicator/united states/yield curve');
      
      return {
        tedSpread: tedData?.[0]?.Value || null,
        creditSpread: creditData?.[0]?.Value || null,
        yieldCurve: yieldData?.[0]?.Value || null,
      };
    } catch (error) {
      return {
        tedSpread: null,
        creditSpread: null,
        yieldCurve: null,
      };
    }
  }

  // Get gold-related economic events
  async getGoldImpactEvents(): Promise<Array<{
    date: string;
    event: string;
    importance: 'low' | 'medium' | 'high';
    goldImpact: 'bullish' | 'bearish' | 'neutral';
    description: string;
  }>> {
    const calendar = await this.getEconomicCalendar('united states');
    
    const goldImpactEvents: Record<string, { impact: 'bullish' | 'bearish' | 'neutral'; desc: string }> = {
      'cpi': { impact: 'bullish', desc: 'Higher inflation = bullish for gold' },
      'inflation': { impact: 'bullish', desc: 'Inflation hedge demand' },
      'nfp': { impact: 'neutral', desc: 'Depends on result vs expectation' },
      'unemployment': { impact: 'bullish', desc: 'Higher unemployment = safe haven demand' },
      'gdp': { impact: 'bearish', desc: 'Strong economy = less gold demand' },
      'interest rate': { impact: 'bearish', desc: 'Higher rates = bearish for gold' },
      'fed': { impact: 'neutral', desc: 'Depends on hawkish/dovish stance' },
    };
    
    return calendar
      .filter(event => event.importance === 'high')
      .map(event => {
        const eventLower = event.event.toLowerCase();
        let goldImpact: 'bullish' | 'bearish' | 'neutral' = 'neutral';
        let description = 'Monitor for impact';
        
        for (const [keyword, info] of Object.entries(goldImpactEvents)) {
          if (eventLower.includes(keyword)) {
            goldImpact = info.impact;
            description = info.desc;
            break;
          }
        }
        
        return {
          date: event.date,
          event: event.event,
          importance: event.importance,
          goldImpact,
          description,
        };
      });
  }

  private mapImportance(value: number): 'low' | 'medium' | 'high' {
    if (value >= 3) return 'high';
    if (value >= 2) return 'medium';
    return 'low';
  }
}









