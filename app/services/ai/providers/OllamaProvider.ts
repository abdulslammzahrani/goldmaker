/**
 * Ollama Provider
 * مزود Ollama للنماذج المحلية
 */

import {
  BaseAIProvider,
  AnalysisInput,
  AnalysisResult,
  AIProviderConfig,
} from './BaseAIProvider';

export class OllamaProvider extends BaseAIProvider {
  constructor(config: AIProviderConfig = {}) {
    super(
      'ollama',
      'Ollama (Local)',
      'أولاما (محلي)',
      'Server',
      '#FF9800',
      {
        baseUrl: 'http://localhost:11434',
        model: 'llama3',
        temperature: 0.7,
        maxTokens: 1000,
        timeout: 60000, // Longer timeout for local models
        ...config,
      }
    );
  }

  async checkAvailability(): Promise<boolean> {
    try {
      const baseUrl = this.config.baseUrl || 'http://localhost:11434';
      const response = await fetch(`${baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.models && data.models.length > 0) {
          this.setStatus('active');
          return true;
        }
      }
      
      this.setStatus('inactive');
      return false;
    } catch (error) {
      this.setStatus('inactive');
      return false;
    }
  }

  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    const startTime = Date.now();
    const baseUrl = this.config.baseUrl || 'http://localhost:11434';

    try {
      const prompt = this.buildAnalysisPrompt(input);

      const response = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.config.model || 'llama3',
          prompt: `You are an expert gold market analyst. Always respond in valid JSON format.\n\n${prompt}`,
          stream: false,
          options: {
            temperature: this.config.temperature || 0.7,
            num_predict: this.config.maxTokens || 1000,
          },
        }),
        signal: AbortSignal.timeout(this.config.timeout || 60000),
      });

      if (!response.ok) {
        this.setStatus('error');
        return this.createErrorResult(`Ollama error: ${response.status}`, startTime);
      }

      const data = await response.json();
      const content = data.response || '';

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
      
      // Check if it's a connection error
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('fetch') || errorMessage.includes('connect')) {
        return this.createErrorResult('Ollama server not running', startTime);
      }
      
      return this.createErrorResult(errorMessage, startTime);
    }
  }

  // Get list of available models from Ollama
  async getAvailableModels(): Promise<string[]> {
    try {
      const baseUrl = this.config.baseUrl || 'http://localhost:11434';
      const response = await fetch(`${baseUrl}/api/tags`);
      
      if (response.ok) {
        const data = await response.json();
        return data.models?.map((m: any) => m.name) || [];
      }
      return [];
    } catch {
      return [];
    }
  }
}
















