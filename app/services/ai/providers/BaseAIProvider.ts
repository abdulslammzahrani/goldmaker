/**
 * Base AI Provider Interface
 * الواجهة الأساسية لجميع مزودي الذكاء الاصطناعي
 */

// ============================================================================
// TYPES
// ============================================================================

export interface AnalysisInput {
  context: string;
  data: {
    price?: number;
    news?: any[];
    technical?: any;
    macro?: any;
    sentiment?: any;
  };
  prompt?: string;
  outputFormat?: 'json' | 'text';
}

export interface AnalysisResult {
  providerId: string;
  providerName: string;
  decision: 'STRONG_BUY' | 'DIP_BUY' | 'HOLD' | 'RALLY_SELL' | 'BIG_SHORT' | 'LIQUIDATE';
  confidence: number;  // 0-100
  reasoning: string;
  reasoningAr: string;
  priceTarget?: number;
  stopLoss?: number;
  timeframe?: string;
  keyFactors: string[];
  sentiment?: 'bullish' | 'bearish' | 'neutral';
  rawResponse?: string;
  executionTime: number;  // ms
  timestamp: Date;
  error?: string;
}

export interface AIProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

export type ProviderStatus = 'active' | 'inactive' | 'error' | 'rate_limited';

// ============================================================================
// BASE PROVIDER ABSTRACT CLASS
// ============================================================================

export abstract class BaseAIProvider {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly icon: string;
  readonly color: string;
  
  protected config: AIProviderConfig;
  protected enabled: boolean = true;
  protected weight: number = 1.0;
  protected historicalAccuracy: number = 0.5;
  protected totalCalls: number = 0;
  protected successfulCalls: number = 0;
  protected status: ProviderStatus = 'inactive';

  constructor(
    id: string,
    name: string,
    nameAr: string,
    icon: string,
    color: string,
    config: AIProviderConfig = {}
  ) {
    this.id = id;
    this.name = name;
    this.nameAr = nameAr;
    this.icon = icon;
    this.color = color;
    this.config = config;
  }

  // Abstract method - must be implemented by each provider
  abstract analyze(input: AnalysisInput): Promise<AnalysisResult>;

  // Check if provider is available
  abstract checkAvailability(): Promise<boolean>;

  // Get provider info
  getInfo() {
    return {
      id: this.id,
      name: this.name,
      nameAr: this.nameAr,
      icon: this.icon,
      color: this.color,
      enabled: this.enabled,
      weight: this.weight,
      status: this.status,
      historicalAccuracy: this.historicalAccuracy,
      totalCalls: this.totalCalls,
      successfulCalls: this.successfulCalls,
    };
  }

  // Enable/disable provider
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // Weight for consensus
  setWeight(weight: number): void {
    this.weight = Math.max(0, Math.min(1, weight));
  }

  getWeight(): number {
    return this.weight;
  }

  // Confidence based on historical accuracy
  getConfidence(): number {
    return this.historicalAccuracy * 100;
  }

  getHistoricalAccuracy(): number {
    return this.historicalAccuracy;
  }

  // Update accuracy after result verification
  updateAccuracy(wasCorrect: boolean): void {
    this.totalCalls++;
    if (wasCorrect) this.successfulCalls++;
    this.historicalAccuracy = this.successfulCalls / this.totalCalls;
  }

  // Get status
  getStatus(): ProviderStatus {
    return this.status;
  }

  setStatus(status: ProviderStatus): void {
    this.status = status;
  }

  // Update config
  updateConfig(config: Partial<AIProviderConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): AIProviderConfig {
    return { ...this.config };
  }

  // Protected helper for creating error result
  protected createErrorResult(error: string, startTime: number): AnalysisResult {
    return {
      providerId: this.id,
      providerName: this.name,
      decision: 'HOLD',
      confidence: 0,
      reasoning: `Error: ${error}`,
      reasoningAr: `خطأ: ${error}`,
      keyFactors: [],
      executionTime: Date.now() - startTime,
      timestamp: new Date(),
      error,
    };
  }

  // Protected helper for building prompts
  protected buildAnalysisPrompt(input: AnalysisInput): string {
    const basePrompt = input.prompt || this.getDefaultPrompt();
    
    let dataContext = '';
    if (input.data.price) {
      dataContext += `Current Gold Price: $${input.data.price.toFixed(2)}\n`;
    }
    if (input.data.news && input.data.news.length > 0) {
      dataContext += `Recent News (${input.data.news.length} items):\n`;
      input.data.news.slice(0, 5).forEach((n, i) => {
        dataContext += `${i + 1}. ${n.title}\n`;
      });
    }
    if (input.data.technical) {
      dataContext += `Technical Indicators: RSI=${input.data.technical.rsi?.toFixed(1) || 'N/A'}\n`;
    }
    if (input.data.macro) {
      dataContext += `Macro Data: VIX=${input.data.macro.vix?.toFixed(1) || 'N/A'}\n`;
    }

    return `${basePrompt}\n\nContext:\n${input.context}\n\nMarket Data:\n${dataContext}\n\nProvide your analysis in JSON format with the following structure:
{
  "decision": "STRONG_BUY" | "DIP_BUY" | "HOLD" | "RALLY_SELL" | "BIG_SHORT",
  "confidence": 0-100,
  "reasoning": "English explanation",
  "reasoningAr": "تفسير بالعربية",
  "sentiment": "bullish" | "bearish" | "neutral",
  "keyFactors": ["factor1", "factor2"],
  "priceTarget": number or null,
  "timeframe": "1h" | "4h" | "1d" | "1w"
}`;
  }

  protected getDefaultPrompt(): string {
    return `You are a professional gold market analyst with expertise in technical analysis, fundamental analysis, and market sentiment. Analyze the provided market data and give a trading recommendation.

Consider:
1. Technical indicators and chart patterns
2. Macro-economic factors (Fed policy, inflation, USD strength)
3. Geopolitical risks and safe-haven demand
4. Market sentiment and news impact
5. Volume and liquidity conditions`;
  }

  // Parse JSON response from AI
  protected parseJsonResponse(response: string): Partial<AnalysisResult> {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          decision: this.normalizeDecision(parsed.decision),
          confidence: Math.max(0, Math.min(100, parsed.confidence || 50)),
          reasoning: parsed.reasoning || '',
          reasoningAr: parsed.reasoningAr || parsed.reasoning || '',
          sentiment: parsed.sentiment,
          keyFactors: parsed.keyFactors || [],
          priceTarget: parsed.priceTarget,
          timeframe: parsed.timeframe,
        };
      }
    } catch (e) {
      console.error('Failed to parse AI response:', e);
    }

    // Fallback: try to extract decision from text
    return this.extractFromText(response);
  }

  protected normalizeDecision(decision: string): AnalysisResult['decision'] {
    const normalized = decision?.toUpperCase().replace(/[\s_-]/g, '_');
    const validDecisions: AnalysisResult['decision'][] = [
      'STRONG_BUY', 'DIP_BUY', 'HOLD', 'RALLY_SELL', 'BIG_SHORT', 'LIQUIDATE'
    ];
    
    if (validDecisions.includes(normalized as any)) {
      return normalized as AnalysisResult['decision'];
    }

    // Map common variations
    if (normalized.includes('BUY') || normalized.includes('LONG')) {
      return normalized.includes('STRONG') ? 'STRONG_BUY' : 'DIP_BUY';
    }
    if (normalized.includes('SELL') || normalized.includes('SHORT')) {
      return normalized.includes('BIG') ? 'BIG_SHORT' : 'RALLY_SELL';
    }

    return 'HOLD';
  }

  protected extractFromText(text: string): Partial<AnalysisResult> {
    const lowerText = text.toLowerCase();
    let decision: AnalysisResult['decision'] = 'HOLD';
    let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';

    if (lowerText.includes('strong buy') || lowerText.includes('شراء قوي')) {
      decision = 'STRONG_BUY';
      sentiment = 'bullish';
    } else if (lowerText.includes('buy') || lowerText.includes('شراء')) {
      decision = 'DIP_BUY';
      sentiment = 'bullish';
    } else if (lowerText.includes('short') || lowerText.includes('بيع مكشوف')) {
      decision = 'BIG_SHORT';
      sentiment = 'bearish';
    } else if (lowerText.includes('sell') || lowerText.includes('بيع')) {
      decision = 'RALLY_SELL';
      sentiment = 'bearish';
    }

    return {
      decision,
      confidence: 50,
      reasoning: text.slice(0, 500),
      reasoningAr: text.slice(0, 500),
      sentiment,
      keyFactors: [],
    };
  }
}
















