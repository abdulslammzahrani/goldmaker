/**
 * OpenAI Provider
 * مزود OpenAI GPT
 */

import {
  BaseAIProvider,
  AnalysisInput,
  AnalysisResult,
  AIProviderConfig,
} from './BaseAIProvider';

export class OpenAIProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig = {}) {
    super(
      'openai',
      'OpenAI GPT-4',
      'OpenAI GPT-4',
      'Brain',
      '#00E676',
      {
        model: 'gpt-4o-mini',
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
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
      });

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

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an expert gold market analyst. Always respond in valid JSON format.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: this.config.temperature || 0.7,
          max_tokens: this.config.maxTokens || 1000,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        this.setStatus(response.status === 429 ? 'rate_limited' : 'error');
        return this.createErrorResult(`API error: ${response.status}`, startTime);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';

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
















