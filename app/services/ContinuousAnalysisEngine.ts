/**
 * Continuous Analysis Engine
 * محرك التحليل المستمر للأخبار
 */

import { NewsItem, NewsAnalysisResult, analyzeNewsSentiment } from './NewsAnalysisService';
import { analyzeNewsWithAI, AINewsAnalysis } from './AIAnalysisService';
import { findBestMatchingPattern, calculatePatternPrediction } from './HistoricalPatternsService';

export interface QuickAnalysisResult {
  priority: number; // 0-1
  category: string;
  estimatedImpact: 'high' | 'medium' | 'low';
  keywords: string[];
  needsDeepAnalysis: boolean;
  processingTime: number; // milliseconds
}

export interface DeepAnalysisResult {
  aiAnalysis: AINewsAnalysis | null;
  patternMatch: {
    pattern: any;
    predictedImpact: number;
    confidence: number;
  } | null;
  contextualFactors: string[];
  processingTime: number; // milliseconds
}

export interface ContextualResult {
  relatedNews: NewsItem[];
  cumulativeSentiment: number;
  trendDirection: 'up' | 'down' | 'neutral';
  patternMatches: number;
  processingTime: number;
}

export interface CumulativeResult {
  totalImpact: number;
  averageSentiment: number;
  dominantCategory: string;
  urgency: 'immediate' | 'soon' | 'when_ready';
  recommendedAction: string;
  processingTime: number;
}

/**
 * محرك التحليل المستمر
 */
export class ContinuousAnalysisEngine {
  private newsHistory: NewsItem[] = [];
  private maxHistorySize: number = 1000; // Keep last 1000 news items
  private analysisCache: Map<string, NewsAnalysisResult> = new Map();

  /**
   * تحليل فوري (< 100ms)
   */
  quickAnalyze(news: NewsItem): QuickAnalysisResult {
    const startTime = performance.now();

    // Extract keywords
    const keywords = this.extractKeywords(news.title + ' ' + news.summary);

    // Estimate impact
    const estimatedImpact = this.estimateImpactFromKeywords(keywords);

    // Calculate priority
    const priority = this.calculatePriority(news, keywords, estimatedImpact);

    // Determine if deep analysis is needed
    const needsDeepAnalysis = priority >= 0.7 || estimatedImpact === 'high';

    const processingTime = performance.now() - startTime;

    return {
      priority,
      category: news.category,
      estimatedImpact,
      keywords,
      needsDeepAnalysis,
      processingTime,
    };
  }

  /**
   * تحليل عميق (AI) - 1-10 seconds
   */
  async deepAnalyze(news: NewsItem, currentPrice: number = 2000): Promise<DeepAnalysisResult> {
    const startTime = performance.now();

    // AI Analysis
    let aiAnalysis: AINewsAnalysis | null = null;
    try {
      aiAnalysis = await analyzeNewsWithAI(news.title, news.summary || news.titleAr, currentPrice);
    } catch (error) {
      console.warn('AI analysis failed:', error);
    }

    // Pattern Matching
    let patternMatch: DeepAnalysisResult['patternMatch'] = null;
    try {
      const pattern = findBestMatchingPattern(news.category, news.sentiment, news.impact);
      if (pattern) {
        const prediction = calculatePatternPrediction(pattern, currentPrice, 60);
        patternMatch = {
          pattern,
          predictedImpact: prediction.predictedPriceChange,
          confidence: prediction.confidence,
        };
      }
    } catch (error) {
      console.warn('Pattern matching failed:', error);
    }

    // Contextual factors
    const contextualFactors: string[] = [];
    if (aiAnalysis?.keyFactors) {
      contextualFactors.push(...aiAnalysis.keyFactors);
    }
    if (patternMatch) {
      contextualFactors.push(`Pattern match: ${patternMatch.pattern.category} (${patternMatch.pattern.sampleSize} cases)`);
    }

    const processingTime = performance.now() - startTime;

    return {
      aiAnalysis,
      patternMatch,
      contextualFactors,
      processingTime,
    };
  }

  /**
   * تحليل سياقي (ربط بالأخبار السابقة) - < 500ms
   */
  contextualAnalyze(news: NewsItem, historyWindow: number = 3600000): ContextualResult {
    const startTime = performance.now();

    // Get recent news (last hour by default)
    const now = Date.now();
    const recentNews = this.newsHistory.filter(
      (item) => now - item.timestamp.getTime() <= historyWindow
    );

    // Find related news
    const relatedNews = recentNews.filter((item) => {
      // Same category
      if (item.category === news.category) return true;

      // Similar keywords
      const newsKeywords = this.extractKeywords(news.title);
      const itemKeywords = this.extractKeywords(item.title);
      const commonKeywords = newsKeywords.filter((kw) => itemKeywords.includes(kw));
      return commonKeywords.length >= 2;
    });

    // Calculate cumulative sentiment
    const sentiments = relatedNews.map((item) => {
      const analysis = this.analysisCache.get(item.id);
      return analysis?.sentimentScore || 50;
    });
    const cumulativeSentiment =
      sentiments.length > 0
        ? sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length
        : 50;

    // Determine trend
    let trendDirection: 'up' | 'down' | 'neutral' = 'neutral';
    if (cumulativeSentiment > 60) trendDirection = 'up';
    else if (cumulativeSentiment < 40) trendDirection = 'down';

    // Count pattern matches
    let patternMatches = 0;
    relatedNews.forEach((item) => {
      const pattern = findBestMatchingPattern(item.category, item.sentiment, item.impact);
      if (pattern) patternMatches++;
    });

    const processingTime = performance.now() - startTime;

    return {
      relatedNews: relatedNews.slice(0, 10), // Limit to 10 most recent
      cumulativeSentiment: Math.round(cumulativeSentiment),
      trendDirection,
      patternMatches,
      processingTime,
    };
  }

  /**
   * تحليل تراكمي (تأثير مجموعة أخبار)
   */
  cumulativeAnalyze(newsGroup: NewsItem[]): CumulativeResult {
    const startTime = performance.now();

    if (newsGroup.length === 0) {
      return {
        totalImpact: 0,
        averageSentiment: 50,
        dominantCategory: 'gold',
        urgency: 'when_ready',
        recommendedAction: 'HOLD',
        processingTime: performance.now() - startTime,
      };
    }

    // Analyze each news item
    const analyses = newsGroup.map((news) => {
      const cached = this.analysisCache.get(news.id);
      if (cached) return cached;
      return analyzeNewsSentiment(news);
    });

    // Calculate total impact
    const totalImpact = analyses.reduce((sum, analysis) => sum + analysis.priceImpact, 0);

    // Calculate average sentiment
    const averageSentiment =
      analyses.reduce((sum, analysis) => sum + analysis.sentimentScore, 0) / analyses.length;

    // Find dominant category
    const categoryCounts: Record<string, number> = {};
    newsGroup.forEach((news) => {
      categoryCounts[news.category] = (categoryCounts[news.category] || 0) + 1;
    });
    const dominantCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'gold';

    // Determine urgency
    let urgency: 'immediate' | 'soon' | 'when_ready' = 'when_ready';
    const highImpactCount = newsGroup.filter((n) => n.impact === 'high').length;
    if (highImpactCount >= 2 || Math.abs(totalImpact) > 30) {
      urgency = 'immediate';
    } else if (highImpactCount >= 1 || Math.abs(totalImpact) > 15) {
      urgency = 'soon';
    }

    // Recommend action
    let recommendedAction = 'HOLD';
    if (averageSentiment > 70 && totalImpact > 20) {
      recommendedAction = 'STRONG_BUY';
    } else if (averageSentiment > 60 && totalImpact > 10) {
      recommendedAction = 'BUY';
    } else if (averageSentiment < 30 && totalImpact < -20) {
      recommendedAction = 'STRONG_SELL';
    } else if (averageSentiment < 40 && totalImpact < -10) {
      recommendedAction = 'SELL';
    }

    const processingTime = performance.now() - startTime;

    return {
      totalImpact: Math.round(totalImpact * 100) / 100,
      averageSentiment: Math.round(averageSentiment),
      dominantCategory,
      urgency,
      recommendedAction,
      processingTime,
    };
  }

  /**
   * تحليل كامل (جميع المراحل)
   */
  async fullAnalyze(
    news: NewsItem,
    currentPrice: number = 2000
  ): Promise<{
    quick: QuickAnalysisResult;
    deep: DeepAnalysisResult;
    contextual: ContextualResult;
    fullAnalysis: NewsAnalysisResult;
  }> {
    // Quick analysis
    const quick = this.quickAnalyze(news);

    // Deep analysis (only if needed)
    const deep = quick.needsDeepAnalysis ? await this.deepAnalyze(news, currentPrice) : {
      aiAnalysis: null,
      patternMatch: null,
      contextualFactors: [],
      processingTime: 0,
    };

    // Contextual analysis
    const contextual = this.contextualAnalyze(news);

    // Full sentiment analysis
    const fullAnalysis = analyzeNewsSentiment(news);

    // Cache the result
    this.analysisCache.set(news.id, fullAnalysis);

    // Add to history
    this.addToHistory(news);

    return {
      quick,
      deep,
      contextual,
      fullAnalysis,
    };
  }

  /**
   * إضافة خبر للتاريخ
   */
  private addToHistory(news: NewsItem): void {
    this.newsHistory.push(news);

    // Limit history size
    if (this.newsHistory.length > this.maxHistorySize) {
      this.newsHistory.shift();
    }
  }

  /**
   * استخراج الكلمات المفتاحية
   */
  private extractKeywords(text: string): string[] {
    const lowerText = text.toLowerCase();

    // Common financial keywords
    const keywords: string[] = [];
    const keywordPatterns = [
      'gold',
      'fed',
      'federal reserve',
      'interest rate',
      'inflation',
      'usd',
      'dollar',
      'crisis',
      'war',
      'geopolitical',
      'surge',
      'drop',
      'rise',
      'fall',
      'الذهب',
      'الفيدرالي',
      'أزمة',
      'حرب',
      'ارتفاع',
      'انخفاض',
    ];

    keywordPatterns.forEach((pattern) => {
      if (lowerText.includes(pattern)) {
        keywords.push(pattern);
      }
    });

    return keywords;
  }

  /**
   * تقدير التأثير من الكلمات المفتاحية
   */
  private estimateImpactFromKeywords(keywords: string[]): 'high' | 'medium' | 'low' {
    const highImpactKeywords = ['fed', 'federal reserve', 'crisis', 'war', 'الفيدرالي', 'أزمة', 'حرب'];
    const mediumImpactKeywords = ['inflation', 'usd', 'dollar', 'geopolitical', 'جيوسياسي'];

    const highCount = keywords.filter((kw) => highImpactKeywords.includes(kw)).length;
    const mediumCount = keywords.filter((kw) => mediumImpactKeywords.includes(kw)).length;

    if (highCount > 0) return 'high';
    if (mediumCount > 0) return 'medium';
    return 'low';
  }

  /**
   * حساب الأولوية
   */
  private calculatePriority(
    news: NewsItem,
    keywords: string[],
    estimatedImpact: 'high' | 'medium' | 'low'
  ): number {
    let priority = 0.5; // Base priority

    // Category weight
    const categoryWeights: Record<string, number> = {
      fed: 0.9,
      geopolitical: 0.85,
      usd: 0.7,
      gold: 0.6,
      markets: 0.5,
    };
    priority = categoryWeights[news.category] || 0.5;

    // Impact weight
    const impactWeights: Record<string, number> = {
      high: 0.3,
      medium: 0.15,
      low: 0.05,
    };
    priority += impactWeights[estimatedImpact] || 0;

    // Keywords weight
    priority += Math.min(0.1, keywords.length * 0.02);

    // Sentiment weight
    if (news.sentiment === 'bullish' || news.sentiment === 'bearish') {
      priority += 0.05;
    }

    return Math.min(1, priority);
  }

  /**
   * الحصول على التاريخ
   */
  getHistory(): NewsItem[] {
    return [...this.newsHistory];
  }

  /**
   * مسح الكاش
   */
  clearCache(): void {
    this.analysisCache.clear();
  }

  /**
   * الحصول على إحصائيات
   */
  getStats(): {
    historySize: number;
    cacheSize: number;
    avgProcessingTime: number;
  } {
    return {
      historySize: this.newsHistory.length,
      cacheSize: this.analysisCache.size,
      avgProcessingTime: 0, // TODO: Track average processing time
    };
  }
}





