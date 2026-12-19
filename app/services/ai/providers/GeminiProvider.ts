/**
 * Gemini Provider
 * مزود Google Gemini
 */

import {
  BaseAIProvider,
  AnalysisInput,
  AnalysisResult,
  AIProviderConfig,
} from './BaseAIProvider';

export class GeminiProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig = {}) {
    super(
      'gemini',
      'Google Gemini',
      'جوجل جيميناي',
      'Sparkles',
      '#4285F4',
      {
        model: 'gemini-1.5-flash',
        temperature: 0.7,
        maxTokens: 1000,
        timeout: 30000,
        ...config,
      }
    );
  }

  async checkAvailability(): Promise<boolean> {
    if (!this.config.apiKey) {
      this.setStatus('inactive');
      return false;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${this.config.apiKey}`
      );

      if (response.ok) {
        this.setStatus('active');
        return true;
      } else if (response.status === 429) {
        this.setStatus('rate_limited');
        return false;
      } else {
        this.setStatus('error');
        return false;
      }
    } catch (error) {
      this.setStatus('error');
      return false;
    }
  }

  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    const startTime = Date.now();

    if (!this.config.apiKey) {
      return this.createErrorResult('API key not configured', startTime);
    }

    try {
      const prompt = this.buildAnalysisPrompt(input);
      const model = this.config.model || 'gemini-1.5-flash';

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.config.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are an expert gold market analyst. Always respond in valid JSON format.\n\n${prompt}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: this.config.temperature || 0.7,
              maxOutputTokens: this.config.maxTokens || 1000,
            },
          }),
        }
      );

      if (!response.ok) {
        this.setStatus(response.status === 429 ? 'rate_limited' : 'error');
        return this.createErrorResult(`API error: ${response.status}`, startTime);
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

      this.setStatus('active');
      const parsed = this.parseJsonResponse(content);

      return {
        providerId: this.id,
        providerName: this.name,
        decision: parsed.decision || 'HOLD',
        confidence: parsed.confidence || 50,
        reasoning: parsed.reasoning || content,
        reasoningAr: parsed.reasoningAr || content,
        sentiment: parsed.sentiment,
        keyFactors: parsed.keyFactors || [],
        priceTarget: parsed.priceTarget,
        timeframe: parsed.timeframe,
        rawResponse: content,
        executionTime: Date.now() - startTime,
        timestamp: new Date(),
      };
    } catch (error) {
      this.setStatus('error');
      return this.createErrorResult(
        error instanceof Error ? error.message : 'Unknown error',
        startTime
      );
    }
  }
}
















