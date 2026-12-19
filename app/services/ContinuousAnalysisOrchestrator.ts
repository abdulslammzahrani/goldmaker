/**
 * Continuous Analysis Orchestrator
 * منسق نظام التحليل المستمر - يجمع كل المكونات
 */

import { NewsItem } from './NewsAnalysisService';
import { NewsStreamEngine, createDefaultNewsStreamEngine } from './NewsStreamEngine';
import { ContinuousAnalysisEngine } from './ContinuousAnalysisEngine';
import { getPatternDatabase, PatternRecord } from './PatternDatabase';
import { getDecisionEngine, Decision, DecisionInput } from './DecisionEngine';
import { getSmartAlertsService } from './SmartAlertsService';
import { analyzeNewsSentiment } from './NewsAnalysisService';
import { analyzeNewsWithAI } from './AIAnalysisService';
import { calculateAllIndicators } from './TechnicalAnalysisService';
import { AINewsAnalysis } from './AIAnalysisService';

export interface AnalysisResult {
  news: NewsItem;
  quickAnalysis: any;
  deepAnalysis: any;
  contextualAnalysis: any;
  fullAnalysis: any;
  patternMatches: PatternRecord[];
  decision?: Decision;
}

export interface OrchestratorConfig {
  enableNewsStream: boolean;
  enableAIAnalysis: boolean;
  enablePatternLearning: boolean;
  enableDecisions: boolean;
  currentPrice: number;
  onDecision?: (decision: Decision) => void;
  onAlert?: (alert: any) => void;
  onAnalysisComplete?: (result: AnalysisResult) => void;
}

/**
 * منسق التحليل المستمر
 */
export class ContinuousAnalysisOrchestrator {
  private config: OrchestratorConfig;
  private newsStream?: NewsStreamEngine;
  private analysisEngine: ContinuousAnalysisEngine;
  private patternDB: ReturnType<typeof getPatternDatabase>;
  private decisionEngine: ReturnType<typeof getDecisionEngine>;
  private alertsService: ReturnType<typeof getSmartAlertsService>;
  private isRunning: boolean = false;
  private analysisQueue: NewsItem[] = [];
  private processing: boolean = false;

  constructor(config: OrchestratorConfig) {
    this.config = config;
    this.analysisEngine = new ContinuousAnalysisEngine();
    this.patternDB = getPatternDatabase();
    this.decisionEngine = getDecisionEngine();
    this.alertsService = getSmartAlertsService();

    // Initialize pattern database
    this.patternDB.initialize().catch(console.error);
  }

  /**
   * بدء النظام
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Orchestrator is already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting Continuous Analysis Orchestrator...');

    // Initialize news stream if enabled
    if (this.config.enableNewsStream) {
      this.newsStream = createDefaultNewsStreamEngine(
        (news) => this.handleNewsReceived(news),
        (error, source) => {
          console.error(`News stream error from ${source}:`, error);
        }
      );
      this.newsStream.start();
    }

    // Start processing queue
    this.processQueue();

    console.log('✅ Continuous Analysis Orchestrator started');
  }

  /**
   * إيقاف النظام
   */
  stop(): void {
    this.isRunning = false;
    this.newsStream?.stop();
    console.log('🛑 Continuous Analysis Orchestrator stopped');
  }

  /**
   * معالجة خبر مستلم
   */
  private async handleNewsReceived(news: NewsItem): Promise<void> {
    // Add to queue
    this.analysisQueue.push(news);

    // Process if not already processing
    if (!this.processing) {
      this.processQueue();
    }
  }

  /**
   * معالجة قائمة الانتظار
   */
  private async processQueue(): Promise<void> {
    if (this.processing || this.analysisQueue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.analysisQueue.length > 0 && this.isRunning) {
      const news = this.analysisQueue.shift();
      if (!news) break;

      try {
        await this.analyzeNews(news);
      } catch (error) {
        console.error('Error analyzing news:', error);
      }
    }

    this.processing = false;

    // Check again after a short delay
    if (this.analysisQueue.length > 0) {
      setTimeout(() => this.processQueue(), 100);
    }
  }

  /**
   * تحليل خبر كامل
   */
  private async analyzeNews(news: NewsItem): Promise<AnalysisResult> {
    // 1. Quick analysis
    const quickAnalysis = this.analysisEngine.quickAnalyze(news);

    // 2. Deep analysis (if needed and enabled)
    let deepAnalysis = null;
    if (quickAnalysis.needsDeepAnalysis && this.config.enableAIAnalysis) {
      deepAnalysis = await this.analysisEngine.deepAnalyze(news, this.config.currentPrice);
    }

    // 3. Contextual analysis
    const contextualAnalysis = this.analysisEngine.contextualAnalyze(news);

    // 4. Full sentiment analysis
    const fullAnalysis = analyzeNewsSentiment(news);

    // 5. Pattern matching
    let patternMatches: PatternRecord[] = [];
    if (this.config.enablePatternLearning) {
      try {
        patternMatches = await this.patternDB.findSimilarPatterns(
          news.category,
          news.sentiment,
          quickAnalysis.keywords,
          5
        );
      } catch (error) {
        console.warn('Pattern matching failed:', error);
      }
    }

    // 6. Save pattern for learning
    if (this.config.enablePatternLearning) {
      try {
        await this.patternDB.savePattern({
          id: `pattern-${news.id}`,
          newsId: news.id,
          category: news.category,
          sentiment: news.sentiment,
          keywords: quickAnalysis.keywords,
          title: news.title,
          source: news.source,
          predictedImpact: fullAnalysis.priceImpact,
          predictedDirection: fullAnalysis.priceImpact > 0 ? 'up' : fullAnalysis.priceImpact < 0 ? 'down' : 'neutral',
          predictedTimeToImpact: fullAnalysis.timeToImpact,
          confidence: fullAnalysis.confidence,
          predictedPrice: this.config.currentPrice + fullAnalysis.priceImpact,
          currentPrice: this.config.currentPrice,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } catch (error) {
        console.warn('Failed to save pattern:', error);
      }
    }

    // 7. Create alerts
    if (Math.abs(fullAnalysis.priceImpact) > 10 || fullAnalysis.confidence > 75) {
      this.alertsService.createNewsAlert(news, fullAnalysis.priceImpact, fullAnalysis.confidence);
    }

    const result: AnalysisResult = {
      news,
      quickAnalysis,
      deepAnalysis,
      contextualAnalysis,
      fullAnalysis,
      patternMatches,
    };

    // 8. Generate decision if enabled
    if (this.config.enableDecisions) {
      try {
        const decision = await this.generateDecision(result);
        result.decision = decision;
        this.config.onDecision?.(decision);
      } catch (error) {
        console.error('Failed to generate decision:', error);
      }
    }

    // Notify completion
    this.config.onAnalysisComplete?.(result);

    return result;
  }

  /**
   * توليد قرار من نتيجة التحليل
   */
  private async generateDecision(analysisResult: AnalysisResult): Promise<Decision> {
    // Collect all news analyses
    const newsAnalyses = new Map<string, any>();
    newsAnalyses.set(analysisResult.news.id, analysisResult.fullAnalysis);

    // Collect AI analyses
    const aiAnalyses = new Map<string, AINewsAnalysis>();
    if (analysisResult.deepAnalysis?.aiAnalysis) {
      aiAnalyses.set(analysisResult.news.id, analysisResult.deepAnalysis.aiAnalysis);
    }

    // Get recent news for context
    const recentNews = this.analysisEngine.getHistory().slice(-10);
    const highImpactNews = recentNews.filter((n) => {
      const analysis = analyzeNewsSentiment(n);
      return Math.abs(analysis.priceImpact) > 10;
    });

    // Calculate average sentiment
    const allAnalyses = Array.from(newsAnalyses.values());
    const averageSentiment =
      allAnalyses.length > 0
        ? allAnalyses.reduce((sum, a) => sum + a.sentimentScore, 0) / allAnalyses.length
        : 50;

    // Calculate total impact
    const totalImpact = allAnalyses.reduce((sum, a) => sum + a.priceImpact, 0);

    // Get technical indicators (simplified - would need price data)
    // For now, we'll skip technical indicators in this context

    const decisionInput: DecisionInput = {
      currentPrice: this.config.currentPrice,
      newsAnalysis: {
        averageSentiment,
        totalImpact,
        highImpactNews: [analysisResult.news, ...highImpactNews],
        analysisResults: newsAnalyses,
      },
      aiAnalysis: aiAnalyses,
      patterns: analysisResult.patternMatches,
    };

    const decision = await this.decisionEngine.generateDecision(decisionInput);

    // Create alert for decision
    this.alertsService.createDecisionAlert(decision);

    return decision;
  }

  /**
   * الحصول على القرار الحالي
   */
  async getCurrentDecision(): Promise<Decision | null> {
    // This would typically get the most recent decision
    // For now, we'll return null and let the component handle it
    return null;
  }

  /**
   * الحصول على إحصائيات
   */
  getStats(): {
    queueSize: number;
    isProcessing: boolean;
    newsStreamStats?: any;
    analysisStats?: any;
    patternStats?: any;
  } {
    return {
      queueSize: this.analysisQueue.length,
      isProcessing: this.processing,
      newsStreamStats: this.newsStream?.getStats(),
      analysisStats: this.analysisEngine.getStats(),
    };
  }
}

// Singleton instance
let orchestratorInstance: ContinuousAnalysisOrchestrator | null = null;

/**
 * الحصول على instance المنسق
 */
export function getContinuousAnalysisOrchestrator(
  config: OrchestratorConfig
): ContinuousAnalysisOrchestrator {
  if (!orchestratorInstance) {
    orchestratorInstance = new ContinuousAnalysisOrchestrator(config);
  }
  return orchestratorInstance;
}





