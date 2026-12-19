/**
 * News Analysis Service
 * خدمة لتحليل الأخبار تلقائياً وربطها مع AI components
 */

export interface NewsItem {
  id: string;
  timestamp: Date;
  title: string;
  titleAr: string;
  source: string;
  category: 'gold' | 'usd' | 'fed' | 'geopolitical' | 'markets';
  sentiment: 'bullish' | 'bearish' | 'neutral';
  impact: 'high' | 'medium' | 'low';
  summary: string;
  summaryAr: string;
  url?: string;
}

export interface NewsAnalysisResult {
  sentimentScore: number; // 0-100
  impactScore: number; // 0-100
  priceImpact: number; // Expected price change in dollars
  confidence: number; // 0-100
  keywords: string[];
  relatedPatterns: string[];
  timeToImpact: number; // Minutes until expected impact
}

/**
 * تحليل sentiment من نص الخبر - نسخة محسنة مع NLP متقدم
 */
export function analyzeNewsSentiment(news: NewsItem): NewsAnalysisResult {
  // Keywords for sentiment analysis - قاموس موسع
  const bullishKeywords = [
    // عربي
    'ارتفاع', 'صعود', 'زيادة', 'نمو', 'قوة', 'تحسن', 'إيجابي', 'ممتاز', 'قوي',
    'نمو قوي', 'قفزة', 'ارتفاع حاد', 'تحسن ملحوظ', 'مكاسب', 'ربح', 'فائز',
    'مزدهر', 'متنامي', 'متزايد', 'قوي', 'مستقر', 'مشجع', 'مبشر',
    // English
    'surge', 'rise', 'increase', 'growth', 'strong', 'positive', 'gain', 'rally',
    'jump', 'soar', 'climb', 'advance', 'boost', 'improve', 'excellent', 'bullish',
    'outperform', 'outpace', 'momentum', 'strength', 'robust', 'solid', 'upward'
  ];
  
  const bearishKeywords = [
    // عربي
    'انخفاض', 'هبوط', 'تراجع', 'ضعف', 'تردي', 'سلبي', 'خسارة', 'تراجع حاد',
    'انهيار', 'انكماش', 'تراجع', 'ضعف', 'متردي', 'مقلق', 'مخيف', 'مخاطر',
    'أزمة', 'تراجع', 'هبوط', 'انخفاض', 'ضعيف', 'متراجع', 'متردي',
    // English
    'drop', 'fall', 'decline', 'weak', 'negative', 'loss', 'crash', 'plunge',
    'tumble', 'slump', 'downturn', 'weaken', 'deteriorate', 'concern', 'risk',
    'crisis', 'recession', 'bearish', 'underperform', 'decline', 'weakness'
  ];

  const highImpactKeywords = [
    // عربي
    'فيدرالي', 'فائدة', 'تضخم', 'بنك مركزي', 'حرب', 'أزمة', 'قرار', 'اجتماع',
    'بيانات', 'مؤشر', 'تقرير', 'إعلان', 'تصريح', 'خطاب', 'قمة', 'مؤتمر',
    'استخبارات', 'عسكري', 'جيوسياسي', 'نفط', 'طاقة', 'عملة', 'سوق',
    // English
    'fed', 'rate', 'inflation', 'central bank', 'war', 'crisis', 'decision', 'meeting',
    'data', 'index', 'report', 'announcement', 'statement', 'speech', 'summit', 'conference',
    'intelligence', 'military', 'geopolitical', 'oil', 'energy', 'currency', 'market',
    'fomc', 'cpi', 'gdp', 'employment', 'unemployment', 'policy', 'monetary'
  ];

  // Context-aware keywords (تأثير أقوى)
  const extremeBullishPhrases = [
    'قفزة كبيرة', 'ارتفاع قوي', 'نمو استثنائي', 'مكاسب كبيرة',
    'major surge', 'strong rally', 'exceptional growth', 'significant gains'
  ];

  const extremeBearishPhrases = [
    'انهيار', 'تراجع حاد', 'أزمة', 'خسائر كبيرة',
    'crash', 'sharp decline', 'crisis', 'significant losses'
  ];

  // Analyze title and summary - تحليل سياقي
  const text = `${news.title} ${news.titleAr} ${news.summary} ${news.summaryAr}`.toLowerCase();
  const titleText = `${news.title} ${news.titleAr}`.toLowerCase();
  
  // Count keywords with context awareness
  const bullishCount = bullishKeywords.filter(kw => text.includes(kw.toLowerCase())).length;
  const bearishCount = bearishKeywords.filter(kw => text.includes(kw.toLowerCase())).length;
  const highImpactCount = highImpactKeywords.filter(kw => text.includes(kw.toLowerCase())).length;
  
  // Check for extreme phrases (weighted more)
  const extremeBullish = extremeBullishPhrases.filter(phrase => text.includes(phrase.toLowerCase())).length;
  const extremeBearish = extremeBearishPhrases.filter(phrase => text.includes(phrase.toLowerCase())).length;
  
  // Title has more weight (usually more important)
  const titleBullish = bullishKeywords.filter(kw => titleText.includes(kw.toLowerCase())).length;
  const titleBearish = bearishKeywords.filter(kw => titleText.includes(kw.toLowerCase())).length;

  // Calculate sentiment score (0-100) - حساب محسن
  let sentimentScore = 50; // Neutral
  
  // Base calculation with title weight
  const totalBullish = bullishCount + (titleBullish * 1.5) + (extremeBullish * 3);
  const totalBearish = bearishCount + (titleBearish * 1.5) + (extremeBearish * 3);
  
  if (totalBullish > totalBearish) {
    const diff = totalBullish - totalBearish;
    sentimentScore = 50 + Math.min(45, diff * 8); // Max 95
  } else if (totalBearish > totalBullish) {
    const diff = totalBearish - totalBullish;
    sentimentScore = 50 - Math.min(45, diff * 8); // Min 5
  }

  // Map existing sentiment to score if available
  if (news.sentiment === 'bullish') {
    sentimentScore = Math.max(sentimentScore, 60);
  } else if (news.sentiment === 'bearish') {
    sentimentScore = Math.min(sentimentScore, 40);
  }

  // Calculate impact score - حساب محسن
  let impactScore = 50;
  const baseImpact = news.impact === 'high' ? 80 : news.impact === 'medium' ? 50 : 30;
  
  // Increase impact based on keywords and category
  let categoryMultiplier = 1;
  if (news.category === 'fed' || news.category === 'geopolitical') {
    categoryMultiplier = 1.5; // Fed and geo news have higher impact
  } else if (news.category === 'gold') {
    categoryMultiplier = 1.2;
  }
  
  impactScore = Math.min(100, baseImpact + (highImpactCount * 3 * categoryMultiplier));
  
  // Boost impact if extreme phrases found
  if (extremeBullish > 0 || extremeBearish > 0) {
    impactScore = Math.min(100, impactScore + 15);
  }

  // Estimate price impact based on sentiment and category
  let priceImpact = 0;
  const priceBaseImpact = impactScore / 10; // Base impact in dollars
  
  if (news.category === 'fed' || news.category === 'geopolitical') {
    priceImpact = sentimentScore > 50 
      ? priceBaseImpact * 2.5  // Bullish Fed/Geo news = strong positive
      : -priceBaseImpact * 2.5; // Bearish = strong negative
  } else if (news.category === 'gold') {
    priceImpact = sentimentScore > 50 ? priceBaseImpact * 1.5 : -priceBaseImpact * 1.5;
  } else {
    priceImpact = sentimentScore > 50 ? priceBaseImpact : -priceBaseImpact;
  }

  // Confidence based on source and impact
  const sourceConfidence: Record<string, number> = {
    'Reuters': 90,
    'Bloomberg': 95,
    'CNBC': 85,
    'Financial Times': 90,
    'MarketWatch': 80,
  };
  
  const confidence = Math.min(100, (sourceConfidence[news.source] || 75) + (impactScore / 10));

  // Extract keywords - تحسين الاستخراج
  const allKeywords = [...bullishKeywords, ...bearishKeywords, ...highImpactKeywords];
  const foundKeywords = allKeywords
    .filter(kw => text.includes(kw.toLowerCase()))
    .slice(0, 8); // Limit to most relevant

  // Related patterns (based on sentiment and category)
  const relatedPatterns: string[] = [];
  if (sentimentScore > 70 && news.category === 'gold') {
    relatedPatterns.push('Morning Star', 'Hammer', 'Engulfing');
  } else if (sentimentScore < 30 && news.category === 'gold') {
    relatedPatterns.push('Evening Star', 'Shooting Star', 'Head & Shoulders');
  }

  // Time to impact (based on category)
  let timeToImpact = 60; // Default 1 hour
  if (news.category === 'fed') timeToImpact = 30; // Fed news impacts quickly
  if (news.category === 'geopolitical') timeToImpact = 120; // Geo takes longer
  if (news.impact === 'high') timeToImpact *= 0.7; // High impact = faster

  return {
    sentimentScore: Math.round(sentimentScore),
    impactScore: Math.round(impactScore),
    priceImpact: Math.round(priceImpact * 100) / 100,
    confidence: Math.round(confidence),
    keywords: foundKeywords.slice(0, 5),
    relatedPatterns,
    timeToImpact: Math.round(timeToImpact),
  };
}

/**
 * تحليل مجموعة من الأخبار وإرجاع متوسط sentiment
 */
export function analyzeNewsBatch(newsItems: NewsItem[]): {
  averageSentiment: number;
  totalImpact: number;
  highImpactNews: NewsItem[];
  sentimentBreakdown: {
    bullish: number;
    bearish: number;
    neutral: number;
  };
} {
  if (newsItems.length === 0) {
    return {
      averageSentiment: 50,
      totalImpact: 0,
      highImpactNews: [],
      sentimentBreakdown: { bullish: 0, bearish: 0, neutral: 0 },
    };
  }

  const analyses = newsItems.map(news => analyzeNewsSentiment(news));
  const averageSentiment = analyses.reduce((sum, a) => sum + a.sentimentScore, 0) / analyses.length;
  const totalImpact = analyses.reduce((sum, a) => sum + a.priceImpact, 0);
  
  const highImpactNews = newsItems.filter((news, idx) => analyses[idx].impactScore > 70);
  
  const sentimentBreakdown = {
    bullish: newsItems.filter(n => n.sentiment === 'bullish').length,
    bearish: newsItems.filter(n => n.sentiment === 'bearish').length,
    neutral: newsItems.filter(n => n.sentiment === 'neutral').length,
  };

  return {
    averageSentiment: Math.round(averageSentiment),
    totalImpact: Math.round(totalImpact * 100) / 100,
    highImpactNews,
    sentimentBreakdown,
  };
}

/**
 * ربط خبر مع تأثير سعري متوقع
 */
export function estimatePriceImpact(news: NewsItem, currentPrice: number): {
  expectedPrice: number;
  priceChange: number;
  priceChangePercent: number;
  timeFrame: string;
} {
  const analysis = analyzeNewsSentiment(news);
  
  const priceChange = analysis.priceImpact;
  const expectedPrice = currentPrice + priceChange;
  const priceChangePercent = (priceChange / currentPrice) * 100;

  let timeFrame = '1-2 ساعات';
  if (analysis.timeToImpact < 30) timeFrame = '15-30 دقيقة';
  else if (analysis.timeToImpact < 60) timeFrame = '30-60 دقيقة';
  else if (analysis.timeToImpact < 120) timeFrame = '1-2 ساعات';
  else timeFrame = '2-4 ساعات';

  return {
    expectedPrice: Math.round(expectedPrice * 100) / 100,
    priceChange: Math.round(priceChange * 100) / 100,
    priceChangePercent: Math.round(priceChangePercent * 100) / 100,
    timeFrame,
  };
}

