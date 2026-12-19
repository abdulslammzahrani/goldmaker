/**
 * Claude Provider
 * مزود Anthropic Claude
 */

import {
  BaseAIProvider,
  AnalysisInput,
  AnalysisResult,
  AIProviderConfig,
} from './BaseAIProvider';

export class ClaudeProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig = {}) {
    super(
      'claude',
      'Anthropic Claude',
      'كلود أنثروبيك',
      'MessageSquare',
      '#D97706',
      {
        model: 'claude-3-haiku-20240307',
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

    // Claude doesn't have a simple availability check endpoint
    // We'll mark as active if API key is present
    this.setStatus('active');
    return true;
  }

  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    const startTime = Date.now();

    if (!this.config.apiKey) {
      return this.createErrorResult('API key not configured', startTime);
    }

    try {
      const prompt = this.buildAnalysisPrompt(input);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.config.model || 'claude-3-haiku-20240307',
          max_tokens: this.config.maxTokens || 1000,
          messages: [
            {
              role: 'user',
              content: `You are an expert gold market analyst. Always respond in valid JSON format.\n\n${prompt}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        this.setStatus(response.status === 429 ? 'rate_limited' : 'error');
        return this.createErrorResult(`API error: ${response.status}`, startTime);
      }

      const data = await response.json();
      const content = data.content?.[0]?.text || '';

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
















