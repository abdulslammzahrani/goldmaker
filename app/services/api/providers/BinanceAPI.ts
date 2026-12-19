/**
 * Binance API Provider
 * مزود Binance للعملات الرقمية
 * 
 * الغرض: Correlation Kill Switch - مراقبة ارتباط BTC/Gold
 * 
 * API Source: Binance Public API
 * Official Documentation: https://binance-docs.github.io/apidocs
 * Base URL: https://api.binance.com
 * 
 * Endpoints Used:
 * - /api/v3/ticker/price - Get current price
 * - /api/v3/ticker/24hr - Get 24h ticker statistics
 * - /api/v3/klines - Get candlestick/kline data
 * 
 * Note: This is a PUBLIC API - no API key required for basic data.
 * For authenticated endpoints, you would need an API key from Binance.
 * 
 * Website: https://www.binance.com
 * API Docs: https://binance-docs.github.io/apidocs
 */

import { BaseAPIProvider, APITestResult, SetupStep } from './BaseAPIProvider';

export class BinanceAPI extends BaseAPIProvider {
  constructor() {
    super(
      'binance',
      'Binance',
      'باينانس',
      'Real-time cryptocurrency prices for BTC/Gold correlation',
      'أسعار العملات الرقمية الفورية لارتباط BTC/الذهب',
      'market',
      'Bitcoin',
      '#F0B90B',
      'https://www.binance.com',
      'https://binance-docs.github.io/apidocs',
      [
        'BTC/USD real-time prices',
        'Correlation monitoring with Gold',
        'Volume and volatility data',
        'No API key for public data',
      ],
      [
        'أسعار BTC/USD الفورية',
        'مراقبة الارتباط مع الذهب',
        'بيانات الحجم والتقلب',
        'لا يحتاج مفتاح للبيانات العامة',
      ],
      false,  // Public API - no key required for basic data
      'https://www.binance.com/en/fee/schedule'
    );
  }

  protected getSetupSteps(): SetupStep[] {
    return [
      {
        step: 1,
        title: 'No API key needed!',
        titleAr: 'لا يحتاج مفتاح API!',
        description: 'Public data is free to access',
        descriptionAr: 'البيانات العامة مجانية',
      },
      {
        step: 2,
        title: 'Just enable it',
        titleAr: 'فقط فعّله',
        description: 'Toggle the switch to start',
        descriptionAr: 'اضغط زر التفعيل للبدء',
      },
      {
        step: 3,
        title: 'Get BTC/Gold correlation',
        titleAr: 'احصل على ارتباط BTC/الذهب',
        description: 'Real-time crypto prices',
        descriptionAr: 'أسعار الكريبتو الفورية',
      },
    ];
  }

  async testConnection(): Promise<APITestResult> {
    const startTime = Date.now();

    try {
      const response = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT');
      const latency = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        if (data.price) {
          return this.createTestResult(
            true,
            latency,
            `Connected - BTC: $${parseFloat(data.price).toLocaleString()}`,
            `متصل - BTC: $${parseFloat(data.price).toLocaleString()}`
          );
        }
      }

      return this.createTestResult(
        false,
        latency,
        'Failed to get price data',
        'فشل في الحصول على بيانات السعر'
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
    const url = `https://api.binance.com${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Binance API error: ${response.status}`);
    }

    return response.json();
  }

  // Get BTC price
  async getBTCPrice(): Promise<{ price: number; timestamp: Date }> {
    const data = await this.makeRequest<{ symbol: string; price: string }>(
      '/api/v3/ticker/price?symbol=BTCUSDT'
    );
    return {
      price: parseFloat(data.price),
      timestamp: new Date(),
    };
  }

  // Get 24h ticker for volatility
  async get24hTicker(): Promise<{
    price: number;
    priceChange: number;
    priceChangePercent: number;
    highPrice: number;
    lowPrice: number;
    volume: number;
  }> {
    const data = await this.makeRequest<any>('/api/v3/ticker/24hr?symbol=BTCUSDT');
    return {
      price: parseFloat(data.lastPrice),
      priceChange: parseFloat(data.priceChange),
      priceChangePercent: parseFloat(data.priceChangePercent),
      highPrice: parseFloat(data.highPrice),
      lowPrice: parseFloat(data.lowPrice),
      volume: parseFloat(data.volume),
    };
  }

  // Get klines/candles for correlation calculation
  async getKlines(
    interval: string = '1h',
    limit: number = 100
  ): Promise<Array<{
    openTime: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>> {
    const data = await this.makeRequest<any[]>(
      `/api/v3/klines?symbol=BTCUSDT&interval=${interval}&limit=${limit}`
    );
    
    return data.map(candle => ({
      openTime: candle[0],
      open: parseFloat(candle[1]),
      high: parseFloat(candle[2]),
      low: parseFloat(candle[3]),
      close: parseFloat(candle[4]),
      volume: parseFloat(candle[5]),
    }));
  }

  // Calculate correlation with gold prices
  calculateCorrelation(btcPrices: number[], goldPrices: number[]): number {
    if (btcPrices.length !== goldPrices.length || btcPrices.length < 2) {
      return 0;
    }

    const n = btcPrices.length;
    
    // Calculate means
    const btcMean = btcPrices.reduce((a, b) => a + b, 0) / n;
    const goldMean = goldPrices.reduce((a, b) => a + b, 0) / n;
    
    // Calculate correlation coefficient
    let numerator = 0;
    let btcVar = 0;
    let goldVar = 0;
    
    for (let i = 0; i < n; i++) {
      const btcDiff = btcPrices[i] - btcMean;
      const goldDiff = goldPrices[i] - goldMean;
      numerator += btcDiff * goldDiff;
      btcVar += btcDiff * btcDiff;
      goldVar += goldDiff * goldDiff;
    }
    
    const denominator = Math.sqrt(btcVar * goldVar);
    if (denominator === 0) return 0;
    
    return numerator / denominator;
  }
}

