/**
 * Node Types Definition
 * تعريف أنواع العقد للـ Workflow Editor
 */

import { Node, Edge } from '@xyflow/react';

// ============================================================================
// NODE CATEGORIES
// ============================================================================

export type NodeCategory = 'input' | 'processing' | 'ai' | 'output' | 'group';

export interface NodeTypeDefinition {
  id: string;
  type: string;
  label: string;
  labelAr: string;
  category: NodeCategory;
  color: string;
  icon: string;
  description: string;
  descriptionAr: string;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  defaultData: Record<string, any>;
}

export interface PortDefinition {
  id: string;
  label: string;
  labelAr: string;
  type: 'number' | 'string' | 'object' | 'array' | 'any';
  required?: boolean;
  optional?: boolean;  // Can be toggled on/off
  description?: string;
  descriptionAr?: string;
  defaultEnabled?: boolean;  // For optional ports
}

// ============================================================================
// INPUT NODES
// ============================================================================

export const priceDataNode: NodeTypeDefinition = {
  id: 'priceData',
  type: 'priceData',
  label: 'Price Data',
  labelAr: 'بيانات السعر',
  category: 'input',
  color: '#F5C518',
  icon: 'TrendingUp',
  description: 'Real-time gold price data feed',
  descriptionAr: 'تغذية بيانات سعر الذهب الحية',
  inputs: [],
  outputs: [
    { id: 'price', label: 'Price', labelAr: 'السعر الحالي', type: 'number', required: true, descriptionAr: 'آخر سعر للذهب' },
    { id: 'candles', label: 'Candles', labelAr: 'الشموع', type: 'array', optional: true, defaultEnabled: true, descriptionAr: 'بيانات OHLCV التاريخية' },
    { id: 'volume', label: 'Volume', labelAr: 'الحجم', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'حجم التداول الحالي' },
    { id: 'ohlc', label: 'OHLC', labelAr: 'فتح/عالي/منخفض/إغلاق', type: 'object', optional: true, defaultEnabled: false, descriptionAr: 'بيانات الشمعة الحالية' },
    { id: 'bid', label: 'Bid', labelAr: 'سعر الشراء', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'أفضل سعر شراء' },
    { id: 'ask', label: 'Ask', labelAr: 'سعر البيع', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'أفضل سعر بيع' },
    { id: 'spread', label: 'Spread', labelAr: 'الفارق', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'الفارق بين البيع والشراء' },
    { id: 'change', label: 'Change %', labelAr: 'نسبة التغير', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'نسبة التغير اليومي' },
  ],
  defaultData: {
    symbol: 'XAUUSD',
    timeframe: '1h',
    candleCount: 100,
    enabledOutputs: ['price', 'candles', 'change'],
  },
};

export const newsInputNode: NodeTypeDefinition = {
  id: 'newsInput',
  type: 'newsInput',
  label: 'News Feed',
  labelAr: 'تغذية الأخبار',
  category: 'input',
  color: '#00E676',
  icon: 'Newspaper',
  description: 'Live news feed with sentiment',
  descriptionAr: 'تغذية الأخبار الحية مع المشاعر',
  inputs: [],
  outputs: [
    { id: 'news', label: 'News', labelAr: 'الأخبار', type: 'array', required: true, descriptionAr: 'قائمة الأخبار' },
    { id: 'count', label: 'Count', labelAr: 'العدد', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'عدد الأخبار' },
    { id: 'bullish', label: 'Bullish News', labelAr: 'أخبار إيجابية', type: 'array', optional: true, defaultEnabled: false, descriptionAr: 'الأخبار الإيجابية فقط' },
    { id: 'bearish', label: 'Bearish News', labelAr: 'أخبار سلبية', type: 'array', optional: true, defaultEnabled: false, descriptionAr: 'الأخبار السلبية فقط' },
    { id: 'highImpact', label: 'High Impact', labelAr: 'عالية التأثير', type: 'array', optional: true, defaultEnabled: false, descriptionAr: 'الأخبار عالية التأثير فقط' },
    { id: 'avgSentiment', label: 'Avg Sentiment', labelAr: 'متوسط المشاعر', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'متوسط المشاعر (-1 إلى 1)' },
  ],
  defaultData: {
    sources: ['all'],
    categories: ['gold', 'usd', 'fed'],
    limit: 20,
    enabledOutputs: ['news', 'count', 'avgSentiment'],
  },
};

export const technicalInputNode: NodeTypeDefinition = {
  id: 'technicalInput',
  type: 'technicalInput',
  label: 'Technical Indicators',
  labelAr: 'المؤشرات الفنية',
  category: 'input',
  color: '#7C4DFF',
  icon: 'BarChart3',
  description: 'RSI, MACD, Bollinger Bands, etc.',
  descriptionAr: 'RSI، MACD، نطاقات بولينجر، إلخ',
  inputs: [],
  outputs: [
    { id: 'indicators', label: 'All Indicators', labelAr: 'جميع المؤشرات', type: 'object', required: true, descriptionAr: 'كل المؤشرات ككائن واحد' },
    { id: 'rsi', label: 'RSI', labelAr: 'مؤشر القوة النسبية', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'مؤشر القوة النسبية (0-100)' },
    { id: 'macd', label: 'MACD', labelAr: 'الماكد', type: 'object', optional: true, defaultEnabled: true, descriptionAr: 'MACD و Signal و Histogram' },
    { id: 'bollinger', label: 'Bollinger', labelAr: 'بولينجر', type: 'object', optional: true, defaultEnabled: false, descriptionAr: 'النطاق العلوي والوسط والسفلي' },
    { id: 'sma', label: 'SMA', labelAr: 'المتوسط البسيط', type: 'object', optional: true, defaultEnabled: false, descriptionAr: 'SMA 20, 50, 200' },
    { id: 'ema', label: 'EMA', labelAr: 'المتوسط الأسي', type: 'object', optional: true, defaultEnabled: false, descriptionAr: 'EMA 12, 26' },
    { id: 'atr', label: 'ATR', labelAr: 'متوسط المدى الحقيقي', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'مؤشر التقلب ATR' },
    { id: 'stochastic', label: 'Stochastic', labelAr: 'ستوكاستيك', type: 'object', optional: true, defaultEnabled: false, descriptionAr: '%K و %D' },
    { id: 'trend', label: 'Trend', labelAr: 'الاتجاه', type: 'string', optional: true, defaultEnabled: true, descriptionAr: 'صاعد/هابط/عرضي' },
  ],
  defaultData: {
    indicators: ['rsi', 'macd', 'bollinger', 'sma', 'ema'],
    enabledOutputs: ['indicators', 'rsi', 'macd', 'trend'],
  },
};

export const apiInputNode: NodeTypeDefinition = {
  id: 'apiInput',
  type: 'apiInput',
  label: 'API Connection',
  labelAr: 'اتصال API',
  category: 'input',
  color: '#9C27B0',
  icon: 'Plug',
  description: 'Connect to configured APIs',
  descriptionAr: 'الاتصال بـ APIs المُعَدة',
  inputs: [],
  outputs: [
    { id: 'data', label: 'Data', labelAr: 'البيانات', type: 'any', required: true, descriptionAr: 'البيانات من API' },
    { id: 'status', label: 'Status', labelAr: 'الحالة', type: 'string', optional: true, defaultEnabled: true, descriptionAr: 'حالة الاتصال' },
    { id: 'latency', label: 'Latency', labelAr: 'زمن الاستجابة', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'زمن الاستجابة بالميلي ثانية' },
  ],
  defaultData: {
    providerId: '',
    endpoint: '',
    enabledOutputs: ['data', 'status'],
  },
};

export const macroDataNode: NodeTypeDefinition = {
  id: 'macroData',
  type: 'macroData',
  label: 'Macro Data',
  labelAr: 'البيانات الكلية',
  category: 'input',
  color: '#FF6B35',
  icon: 'Globe2',
  description: 'Fed, Treasury, VIX data',
  descriptionAr: 'بيانات الفيدرالي والخزانة وVIX',
  inputs: [],
  outputs: [
    { id: 'macro', label: 'Macro Data', labelAr: 'البيانات الكلية', type: 'object' },
    { id: 'vix', label: 'VIX', labelAr: 'VIX', type: 'number' },
    { id: 'dxy', label: 'DXY', labelAr: 'مؤشر الدولار', type: 'number' },
  ],
  defaultData: {
    sources: ['fred', 'treasury'],
  },
};

// ============================================================================
// NEW API INPUT NODES
// ============================================================================

export const twitterInputNode: NodeTypeDefinition = {
  id: 'twitterInput',
  type: 'twitterInput',
  label: 'Twitter/X',
  labelAr: 'تويتر/X',
  category: 'input',
  color: '#1DA1F2',
  icon: 'Twitter',
  description: 'News velocity and trending topics',
  descriptionAr: 'سرعة الأخبار والمواضيع الرائجة',
  inputs: [],
  outputs: [
    { id: 'tweets', label: 'Tweets', labelAr: 'التغريدات', type: 'array', required: true, descriptionAr: 'آخر التغريدات' },
    { id: 'velocity', label: 'Velocity', labelAr: 'السرعة', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'معدل انتشار الخبر' },
    { id: 'trending', label: 'Trending', labelAr: 'الرائج', type: 'array', optional: true, defaultEnabled: true, descriptionAr: 'المواضيع الرائجة' },
    { id: 'sentiment', label: 'Sentiment', labelAr: 'المشاعر', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'مشاعر التغريدات' },
  ],
  defaultData: {
    keywords: ['gold', 'XAUUSD', 'ذهب'],
    limit: 100,
    timeWindow: 5,
    enabledOutputs: ['tweets', 'velocity', 'sentiment'],
  },
};

export const tradingEconomicsNode: NodeTypeDefinition = {
  id: 'tradingEconomics',
  type: 'tradingEconomics',
  label: 'Trading Economics',
  labelAr: 'التقويم الاقتصادي',
  category: 'input',
  color: '#1E88E5',
  icon: 'Calendar',
  description: 'Economic calendar and FSI components',
  descriptionAr: 'التقويم الاقتصادي ومؤشرات الضغط',
  inputs: [],
  outputs: [
    { id: 'events', label: 'Events', labelAr: 'الأحداث', type: 'array', required: true, descriptionAr: 'الأحداث القادمة' },
    { id: 'creditSpread', label: 'Credit Spread', labelAr: 'انتشار الائتمان', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'فروقات الائتمان' },
    { id: 'fsi', label: 'FSI', labelAr: 'مؤشر الضغط', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'مؤشر الضغط المالي' },
    { id: 'gdp', label: 'GDP', labelAr: 'الناتج المحلي', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'معدل نمو الناتج المحلي' },
    { id: 'inflation', label: 'Inflation', labelAr: 'التضخم', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'معدل التضخم' },
  ],
  defaultData: {
    countries: ['US', 'EU', 'CN'],
    importance: 'high',
    enabledOutputs: ['events', 'creditSpread', 'fsi', 'inflation'],
  },
};

export const binanceInputNode: NodeTypeDefinition = {
  id: 'binanceInput',
  type: 'binanceInput',
  label: 'Binance (BTC)',
  labelAr: 'بيانات BTC',
  category: 'input',
  color: '#F0B90B',
  icon: 'Bitcoin',
  description: 'Bitcoin price for correlation tracking',
  descriptionAr: 'سعر البيتكوين لتتبع الارتباط',
  inputs: [],
  outputs: [
    { id: 'btcPrice', label: 'BTC Price', labelAr: 'سعر BTC', type: 'number', required: true, descriptionAr: 'سعر البيتكوين الحالي' },
    { id: 'btcChange', label: 'BTC Change', labelAr: 'تغير BTC', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'نسبة تغير البيتكوين' },
    { id: 'btcVolume', label: 'BTC Volume', labelAr: 'حجم BTC', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'حجم تداول البيتكوين' },
    { id: 'btcCandles', label: 'BTC Candles', labelAr: 'شموع BTC', type: 'array', optional: true, defaultEnabled: true, descriptionAr: 'بيانات شموع البيتكوين' },
  ],
  defaultData: {
    symbol: 'BTCUSDT',
    timeframe: '1h',
    enabledOutputs: ['btcPrice', 'btcChange', 'btcCandles'],
  },
};

export const yahooFinanceNode: NodeTypeDefinition = {
  id: 'yahooFinance',
  type: 'yahooFinance',
  label: 'Yahoo Finance',
  labelAr: 'S&P 500 + VIX',
  category: 'input',
  color: '#720e9e',
  icon: 'LineChart',
  description: 'S&P 500, VIX, and Equity Risk Premium',
  descriptionAr: 'مؤشر S&P 500 وVIX وعلاوة المخاطر',
  inputs: [],
  outputs: [
    { id: 'spyPrice', label: 'SPY Price', labelAr: 'سعر SPY', type: 'number', required: true, descriptionAr: 'سعر S&P 500' },
    { id: 'vix', label: 'VIX', labelAr: 'VIX', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'مؤشر الخوف' },
    { id: 'erp', label: 'ERP', labelAr: 'علاوة المخاطر', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'Equity Risk Premium' },
    { id: 'spyChange', label: 'SPY Change', labelAr: 'تغير SPY', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'نسبة تغير المؤشر' },
    { id: 'spyCandles', label: 'SPY Candles', labelAr: 'شموع SPY', type: 'array', optional: true, defaultEnabled: false, descriptionAr: 'بيانات شموع المؤشر' },
  ],
  defaultData: {
    symbols: ['SPY', '^VIX'],
    enabledOutputs: ['spyPrice', 'vix', 'erp', 'spyChange'],
  },
};

export const miningStocksNode: NodeTypeDefinition = {
  id: 'miningStocks',
  type: 'miningStocks',
  label: 'Mining Stocks',
  labelAr: 'أسهم المناجم',
  category: 'input',
  color: '#8B4513',
  icon: 'Pickaxe',
  description: 'GDX and mining company stocks',
  descriptionAr: 'مؤشر GDX وأسهم شركات التعدين',
  inputs: [],
  outputs: [
    { id: 'gdxPrice', label: 'GDX Price', labelAr: 'سعر GDX', type: 'number', required: true, descriptionAr: 'سعر مؤشر المناجم' },
    { id: 'gdxChange', label: 'GDX Change', labelAr: 'تغير GDX', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'نسبة تغير المؤشر' },
    { id: 'goldRatio', label: 'Gold/GDX Ratio', labelAr: 'نسبة ذهب/GDX', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'نسبة الذهب لمؤشر المناجم' },
    { id: 'topMiners', label: 'Top Miners', labelAr: 'أكبر الشركات', type: 'array', optional: true, defaultEnabled: false, descriptionAr: 'أداء أكبر شركات التعدين' },
  ],
  defaultData: {
    symbols: ['GDX', 'NEM', 'GOLD', 'AEM'],
    enabledOutputs: ['gdxPrice', 'gdxChange', 'goldRatio'],
  },
};

export const worldGoldCouncilNode: NodeTypeDefinition = {
  id: 'worldGoldCouncil',
  type: 'worldGoldCouncil',
  label: 'World Gold Council',
  labelAr: 'العرض والطلب',
  category: 'input',
  color: '#D4AF37',
  icon: 'Gem',
  description: 'Gold supply, demand, and production data',
  descriptionAr: 'بيانات العرض والطلب والإنتاج للذهب',
  inputs: [],
  outputs: [
    { id: 'supply', label: 'Supply', labelAr: 'العرض', type: 'object', required: true, descriptionAr: 'بيانات العرض' },
    { id: 'demand', label: 'Demand', labelAr: 'الطلب', type: 'object', optional: true, defaultEnabled: true, descriptionAr: 'بيانات الطلب' },
    { id: 'centralBanks', label: 'Central Banks', labelAr: 'البنوك المركزية', type: 'object', optional: true, defaultEnabled: true, descriptionAr: 'مشتريات البنوك المركزية' },
    { id: 'etfFlows', label: 'ETF Flows', labelAr: 'تدفقات ETF', type: 'number', optional: true, defaultEnabled: true, descriptionAr: 'تدفقات صناديق الذهب' },
    { id: 'production', label: 'Production', labelAr: 'الإنتاج', type: 'number', optional: true, defaultEnabled: false, descriptionAr: 'إنتاج الذهب العالمي' },
  ],
  defaultData: {
    dataTypes: ['supply', 'demand', 'centralBanks'],
    enabledOutputs: ['supply', 'demand', 'centralBanks', 'etfFlows'],
  },
};

// ============================================================================
// PROCESSING NODES
// ============================================================================

export const normalizerNode: NodeTypeDefinition = {
  id: 'normalizer',
  type: 'normalizer',
  label: 'Normalizer',
  labelAr: 'المُطَبِّع',
  category: 'processing',
  color: '#00BCD4',
  icon: 'Sigma',
  description: 'Z-Score normalization layer',
  descriptionAr: 'طبقة تطبيع Z-Score',
  inputs: [
    { id: 'data', label: 'Data', labelAr: 'البيانات', type: 'any', required: true },
  ],
  outputs: [
    { id: 'normalized', label: 'Normalized', labelAr: 'مُطَبَّع', type: 'object' },
    { id: 'zScore', label: 'Z-Score', labelAr: 'Z-Score', type: 'number' },
  ],
  defaultData: {
    method: 'zscore',
    windowSize: 20,
  },
};

export const sentimentNode: NodeTypeDefinition = {
  id: 'sentiment',
  type: 'sentiment',
  label: 'Sentiment Analyzer',
  labelAr: 'محلل المشاعر',
  category: 'processing',
  color: '#E91E63',
  icon: 'Heart',
  description: 'FinBERT sentiment analysis',
  descriptionAr: 'تحليل المشاعر بـ FinBERT',
  inputs: [
    { id: 'news', label: 'News', labelAr: 'الأخبار', type: 'array', required: true },
  ],
  outputs: [
    { id: 'sentiment', label: 'Sentiment', labelAr: 'المشاعر', type: 'object' },
    { id: 'score', label: 'Score', labelAr: 'النتيجة', type: 'number' },
    { id: 'direction', label: 'Direction', labelAr: 'الاتجاه', type: 'string' },
  ],
  defaultData: {
    model: 'finbert',
    threshold: 0.6,
  },
};

export const quantitativeNode: NodeTypeDefinition = {
  id: 'quantitative',
  type: 'quantitative',
  label: 'Quantitative Trigger',
  labelAr: 'القناص الكمي',
  category: 'processing',
  color: '#FF9800',
  icon: 'Target',
  description: 'Order Blocks, VWAP, Volume Profile',
  descriptionAr: 'مناطق السيولة، VWAP، توزيع الحجم',
  inputs: [
    { id: 'candles', label: 'Candles', labelAr: 'الشموع', type: 'array', required: true },
    { id: 'price', label: 'Price', labelAr: 'السعر', type: 'number', required: true },
  ],
  outputs: [
    { id: 'analysis', label: 'Analysis', labelAr: 'التحليل', type: 'object' },
    { id: 'orderBlocks', label: 'Order Blocks', labelAr: 'مناطق السيولة', type: 'array' },
    { id: 'vwap', label: 'VWAP', labelAr: 'VWAP', type: 'object' },
    { id: 'signal', label: 'Signal', labelAr: 'الإشارة', type: 'object' },
  ],
  defaultData: {
    volumeThreshold: 1.5,
    vwapBands: 2,
  },
};

export const regimeNode: NodeTypeDefinition = {
  id: 'regime',
  type: 'regime',
  label: 'Regime Detector',
  labelAr: 'كاشف النظام',
  category: 'processing',
  color: '#9C27B0',
  icon: 'Activity',
  description: 'Market regime detection',
  descriptionAr: 'اكتشاف نظام السوق',
  inputs: [
    { id: 'macro', label: 'Macro Data', labelAr: 'البيانات الكلية', type: 'object', required: true },
  ],
  outputs: [
    { id: 'regime', label: 'Regime', labelAr: 'النظام', type: 'string' },
    { id: 'analysis', label: 'Analysis', labelAr: 'التحليل', type: 'object' },
    { id: 'goldBias', label: 'Gold Bias', labelAr: 'انحياز الذهب', type: 'string' },
  ],
  defaultData: {},
};

export const correlationNode: NodeTypeDefinition = {
  id: 'correlation',
  type: 'correlation',
  label: 'Correlation Kill Switch',
  labelAr: 'صمام الأمان المترابط',
  category: 'processing',
  color: '#FF1744',
  icon: 'GitBranch',
  description: 'Rolling correlation between assets - triggers exit when all correlate',
  descriptionAr: 'الارتباط اللحظي بين الأصول - يفعل الخروج عند ارتباط الكل',
  inputs: [
    { id: 'btcData', label: 'BTC Data', labelAr: 'بيانات BTC', type: 'object', required: true },
    { id: 'spyData', label: 'SPY Data', labelAr: 'بيانات SPY', type: 'object', required: true },
    { id: 'goldData', label: 'Gold Data', labelAr: 'بيانات الذهب', type: 'object', optional: true, defaultEnabled: true },
  ],
  outputs: [
    { id: 'killSwitch', label: 'Kill Switch', labelAr: 'صمام الأمان', type: 'string', required: true, descriptionAr: 'تفعيل/عدم تفعيل' },
    { id: 'btcGoldCorr', label: 'BTC-Gold Corr', labelAr: 'ارتباط BTC-ذهب', type: 'number', optional: true, defaultEnabled: true },
    { id: 'spyGoldCorr', label: 'SPY-Gold Corr', labelAr: 'ارتباط SPY-ذهب', type: 'number', optional: true, defaultEnabled: true },
    { id: 'btcSpyCorr', label: 'BTC-SPY Corr', labelAr: 'ارتباط BTC-SPY', type: 'number', optional: true, defaultEnabled: true },
    { id: 'avgCorrelation', label: 'Avg Correlation', labelAr: 'متوسط الارتباط', type: 'number', optional: true, defaultEnabled: true },
    { id: 'liquidityRisk', label: 'Liquidity Risk', labelAr: 'خطر السيولة', type: 'string', optional: true, defaultEnabled: true },
  ],
  defaultData: {
    threshold: 0.9,
    windowSize: 20,
    exitOnTrigger: true,
    enabledOutputs: ['killSwitch', 'btcGoldCorr', 'spyGoldCorr', 'avgCorrelation', 'liquidityRisk'],
  },
};

// ============================================================================
// AI NODES
// ============================================================================

export const aiNode: NodeTypeDefinition = {
  id: 'ai',
  type: 'ai',
  label: 'Custom AI',
  labelAr: 'ذكاء اصطناعي مخصص',
  category: 'ai',
  color: '#7C4DFF',
  icon: 'Brain',
  description: 'AI node with custom prompt',
  descriptionAr: 'عقدة AI مع prompt مخصص',
  inputs: [
    { id: 'context', label: 'Context', labelAr: 'السياق', type: 'any' },
  ],
  outputs: [
    { id: 'result', label: 'Result', labelAr: 'النتيجة', type: 'any' },
    { id: 'confidence', label: 'Confidence', labelAr: 'الثقة', type: 'number' },
  ],
  defaultData: {
    model: 'openai',
    prompt: 'Analyze the following market data and provide insights:\n\n{{context}}\n\nProvide your analysis in JSON format.',
    variables: ['context'],
    temperature: 0.7,
    maxTokens: 1000,
  },
};

export const decisionNode: NodeTypeDefinition = {
  id: 'decision',
  type: 'decision',
  label: 'Decision Engine',
  labelAr: 'محرك القرار',
  category: 'ai',
  color: '#00E676',
  icon: 'Zap',
  description: 'Alpha Matrix decision making',
  descriptionAr: 'اتخاذ قرار مصفوفة ألفا',
  inputs: [
    { id: 'sentiment', label: 'Sentiment', labelAr: 'المشاعر', type: 'object' },
    { id: 'technical', label: 'Technical', labelAr: 'الفني', type: 'object' },
    { id: 'regime', label: 'Regime', labelAr: 'النظام', type: 'object' },
    { id: 'quantitative', label: 'Quantitative', labelAr: 'الكمي', type: 'object' },
  ],
  outputs: [
    { id: 'decision', label: 'Decision', labelAr: 'القرار', type: 'string' },
    { id: 'confidence', label: 'Confidence', labelAr: 'الثقة', type: 'number' },
    { id: 'action', label: 'Action', labelAr: 'الإجراء', type: 'object' },
  ],
  defaultData: {},
};

export const predictionNode: NodeTypeDefinition = {
  id: 'prediction',
  type: 'prediction',
  label: 'Price Predictor',
  labelAr: 'متنبئ السعر',
  category: 'ai',
  color: '#F5C518',
  icon: 'TrendingUp',
  description: 'AI-powered price prediction',
  descriptionAr: 'التنبؤ بالسعر بالذكاء الاصطناعي',
  inputs: [
    { id: 'data', label: 'Data', labelAr: 'البيانات', type: 'object', required: true },
  ],
  outputs: [
    { id: 'prediction', label: 'Prediction', labelAr: 'التنبؤ', type: 'object' },
    { id: 'priceTarget', label: 'Target', labelAr: 'الهدف', type: 'number' },
    { id: 'confidence', label: 'Confidence', labelAr: 'الثقة', type: 'number' },
  ],
  defaultData: {
    horizons: ['1h', '4h', '1d'],
  },
};

export const multiAINode: NodeTypeDefinition = {
  id: 'multi-ai',
  type: 'multi-ai',
  label: 'Multi-AI Ensemble',
  labelAr: 'ذكاء اصطناعي متعدد',
  category: 'ai',
  color: '#7C4DFF',
  icon: 'Users',
  description: 'Multiple AI models with consensus voting',
  descriptionAr: 'نماذج AI متعددة مع تصويت الإجماع',
  inputs: [
    { id: 'context', label: 'Context', labelAr: 'السياق', type: 'any', required: true },
    { id: 'price', label: 'Price', labelAr: 'السعر', type: 'number' },
    { id: 'news', label: 'News', labelAr: 'الأخبار', type: 'array' },
    { id: 'technical', label: 'Technical', labelAr: 'الفني', type: 'object' },
  ],
  outputs: [
    { id: 'consensus', label: 'Consensus', labelAr: 'الإجماع', type: 'object' },
    { id: 'decision', label: 'Decision', labelAr: 'القرار', type: 'string' },
    { id: 'confidence', label: 'Confidence', labelAr: 'الثقة', type: 'number' },
    { id: 'individualResults', label: 'Individual Results', labelAr: 'نتائج فردية', type: 'array' },
  ],
  defaultData: {
    providers: { openai: true, gemini: true, claude: false, ollama: false },
    consensusMethod: 'majority_voting',
    prompt: 'Analyze the gold market based on the following data:\n\n{{context}}\n\nProvide a trading decision.',
    temperature: 0.7,
    maxTokens: 1000,
    parallelExecution: true,
  },
};

export const consensusResultNode: NodeTypeDefinition = {
  id: 'consensus-result',
  type: 'consensus-result',
  label: 'Consensus Result',
  labelAr: 'نتيجة الإجماع',
  category: 'output',
  color: '#7C4DFF',
  icon: 'Vote',
  description: 'Display consensus voting results',
  descriptionAr: 'عرض نتائج تصويت الإجماع',
  inputs: [
    { id: 'consensus', label: 'Consensus', labelAr: 'الإجماع', type: 'object', required: true },
  ],
  outputs: [
    { id: 'decision', label: 'Decision', labelAr: 'القرار', type: 'string' },
  ],
  defaultData: {
    showDetails: true,
  },
};

// ============================================================================
// OUTPUT NODES
// ============================================================================

export const signalOutputNode: NodeTypeDefinition = {
  id: 'signalOutput',
  type: 'signalOutput',
  label: 'Trade Signal',
  labelAr: 'إشارة التداول',
  category: 'output',
  color: '#00E676',
  icon: 'Radio',
  description: 'Trading signal output',
  descriptionAr: 'مخرج إشارة التداول',
  inputs: [
    { id: 'decision', label: 'Decision', labelAr: 'القرار', type: 'any', required: true },
  ],
  outputs: [],
  defaultData: {
    format: 'detailed',
  },
};

export const alertNode: NodeTypeDefinition = {
  id: 'alert',
  type: 'alert',
  label: 'Alert',
  labelAr: 'تنبيه',
  category: 'output',
  color: '#FF1744',
  icon: 'Bell',
  description: 'Push notification alert',
  descriptionAr: 'تنبيه إشعار',
  inputs: [
    { id: 'trigger', label: 'Trigger', labelAr: 'المحفز', type: 'any', required: true },
  ],
  outputs: [],
  defaultData: {
    channels: ['push', 'sound'],
    priority: 'high',
  },
};

export const displayNode: NodeTypeDefinition = {
  id: 'display',
  type: 'display',
  label: 'Display',
  labelAr: 'عرض',
  category: 'output',
  color: '#2196F3',
  icon: 'Monitor',
  description: 'Visual output display',
  descriptionAr: 'عرض بصري للنتيجة',
  inputs: [
    { id: 'data', label: 'Data', labelAr: 'البيانات', type: 'any', required: true },
  ],
  outputs: [],
  defaultData: {
    format: 'card',
  },
};

// ============================================================================
// GROUP NODE - للتجميع
// ============================================================================

export const groupNode: NodeTypeDefinition = {
  id: 'group',
  type: 'group',
  label: 'Group',
  labelAr: 'مجموعة',
  category: 'group',
  color: '#9C27B0',
  icon: 'Package',
  description: 'A group of nodes combined into one',
  descriptionAr: 'مجموعة من العقد مجمعة في عقدة واحدة',
  inputs: [], // Dynamic based on contained nodes
  outputs: [], // Dynamic based on contained nodes
  defaultData: {
    name: 'مجموعة جديدة',
    childNodes: [], // IDs of nodes inside
    childEdges: [], // IDs of edges inside
    collapsed: true,
    color: '#9C27B0',
  },
};

// ============================================================================
// GROUP DATA INTERFACE
// ============================================================================

export interface GroupNodeData {
  [key: string]: unknown;
  type: 'group';
  name: string;
  childNodes: any[]; // Using any[] to avoid circular reference
  childEdges: any[];
  collapsed: boolean;
  color: string;
  config: Record<string, any>;
  status?: 'idle' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
  // Computed from children
  externalInputs?: PortDefinition[];
  externalOutputs?: PortDefinition[];
  // Original external edges before grouping (for ungrouping)
  originalExternalEdges?: any[];
}

// ============================================================================
// NODE REGISTRY
// ============================================================================

export const nodeRegistry: Record<string, NodeTypeDefinition> = {
  // Input nodes
  priceData: priceDataNode,
  newsInput: newsInputNode,
  technicalInput: technicalInputNode,
  macroData: macroDataNode,
  apiInput: apiInputNode,
  // New API Input nodes
  twitterInput: twitterInputNode,
  tradingEconomics: tradingEconomicsNode,
  binanceInput: binanceInputNode,
  yahooFinance: yahooFinanceNode,
  miningStocks: miningStocksNode,
  worldGoldCouncil: worldGoldCouncilNode,
  // Processing nodes
  normalizer: normalizerNode,
  sentiment: sentimentNode,
  quantitative: quantitativeNode,
  regime: regimeNode,
  correlation: correlationNode,
  // AI nodes
  ai: aiNode,
  decision: decisionNode,
  prediction: predictionNode,
  'multi-ai': multiAINode,
  // Output nodes
  signalOutput: signalOutputNode,
  alert: alertNode,
  display: displayNode,
  'consensus-result': consensusResultNode,
  // Group node
  group: groupNode,
};

export const nodesByCategory: Record<NodeCategory, NodeTypeDefinition[]> = {
  input: [
    priceDataNode, 
    newsInputNode, 
    technicalInputNode, 
    macroDataNode, 
    apiInputNode,
    twitterInputNode,
    tradingEconomicsNode,
    binanceInputNode,
    yahooFinanceNode,
    miningStocksNode,
    worldGoldCouncilNode,
  ],
  processing: [normalizerNode, sentimentNode, quantitativeNode, regimeNode, correlationNode],
  ai: [aiNode, decisionNode, predictionNode, multiAINode],
  output: [signalOutputNode, alertNode, displayNode, consensusResultNode],
  group: [groupNode],
};

// ============================================================================
// WORKFLOW TYPES
// ============================================================================

// Base node data interface
export interface BaseWorkflowNodeData {
  [key: string]: unknown;
  type: string;
  config: Record<string, any>;
  status?: 'idle' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
  executionTime?: number;
}

// Union type for WorkflowNode data - can be regular node or group node
export type WorkflowNodeData = BaseWorkflowNodeData | GroupNodeData;

export interface WorkflowNode extends Node {
  data: WorkflowNodeData;
}

export interface WorkflowEdge extends Edge {
  data?: {
    sourcePort: string;
    targetPort: string;
  };
}

export interface Workflow {
  id: string;
  name: string;
  nameAr: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: Date;
  updatedAt: Date;
}

