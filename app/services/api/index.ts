/**
 * API Services Index
 * تصدير جميع خدمات API
 */

export * from './providers';
export * from './APIRegistry';
export * from './APIConnectionTester';
export * from './APIUsageTracker';

// Initialize registry with all providers
import { getAPIRegistry } from './APIRegistry';
import { OpenAIAPI } from './providers/OpenAIAPI';
import { GeminiAPI } from './providers/GeminiAPI';
import { ClaudeAPI } from './providers/ClaudeAPI';
import { OllamaAPI } from './providers/OllamaAPI';
import { PolygonAPI } from './providers/PolygonAPI';
import { AlphaVantageAPI } from './providers/AlphaVantageAPI';
import { FinnhubAPI } from './providers/FinnhubAPI';
import { BinanceAPI } from './providers/BinanceAPI';
import { YahooFinanceAPI } from './providers/YahooFinanceAPI';
import { MiningStocksAPI } from './providers/MiningStocksAPI';
import { NewsAPIProvider } from './providers/NewsAPIProvider';
import { TwitterAPI } from './providers/TwitterAPI';
import { FREDProvider } from './providers/FREDProvider';
import { TradingEconomicsAPI } from './providers/TradingEconomicsAPI';
import { WorldGoldCouncilAPI } from './providers/WorldGoldCouncilAPI';

export function initializeAPIRegistry(): void {
  const registry = getAPIRegistry();

  // AI Providers - نماذج الذكاء الاصطناعي
  registry.register(new OpenAIAPI());
  registry.register(new GeminiAPI());
  registry.register(new ClaudeAPI());
  registry.register(new OllamaAPI());

  // Market Data Providers - بيانات السوق
  registry.register(new PolygonAPI());
  registry.register(new AlphaVantageAPI());
  registry.register(new FinnhubAPI());
  registry.register(new BinanceAPI());      // Crypto for correlation
  registry.register(new YahooFinanceAPI()); // S&P 500 + VIX
  registry.register(new MiningStocksAPI()); // GDX + mining companies

  // News Providers - الأخبار والمشاعر
  registry.register(new NewsAPIProvider());
  registry.register(new TwitterAPI());       // News velocity

  // Economic Data Providers - البيانات الاقتصادية
  registry.register(new FREDProvider());
  registry.register(new TradingEconomicsAPI()); // Calendar + Credit Spreads
  registry.register(new WorldGoldCouncilAPI()); // Production + demand data
}

