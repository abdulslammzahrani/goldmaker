/**
 * Anthropic Claude API Provider
 * مزود Claude
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class ClaudeAPI extends BaseAPIProvider {
  constructor() {
    super(
      'claude',
      'Anthropic Claude',
      'كلود أنثروبيك',
      'Claude 3 models for thoughtful AI analysis',
      'نماذج Claude 3 للتحليل المتأني بالذكاء الاصطناعي',
      'ai',
      'MessageSquare',
      '#D97706',
      'https://anthropic.com',
      'https://docs.anthropic.com',
      [
        'Claude 3.5 Sonnet for best quality',
        'Claude 3 Haiku for speed',
        'Long context support',
        'Thoughtful reasoning',
      ],
      [
        'Claude 3.5 Sonnet لأفضل جودة',
        'Claude 3 Haiku للسرعة',
        'دعم السياق الطويل',
        'استدلال متأنٍ',
      ],
      true,
      'https://anthropic.com/pricing'
    );
  }

  async testConnection(): Promise<APITestResult> {
    if (!this.config.apiKey) {
      return this.createTestResult(
        false,
        0,
        'API key not configured',
        'مفتاح API غير مُعَد'
      );
    }

    const startTime = Date.now();

    try {
      // Claude doesn't have a simple health check endpoint
      // We'll make a minimal request
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': this.config.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
      });

      const latency = Date.now() - startTime;

      if (response.ok) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      } else if (response.status === 401) {
        return this.createTestResult(
          false,
          latency,
          'Invalid API key',
          'مفتاح API غير صالح',
          'Authentication failed'
        );
      } else if (response.status === 429) {
        this.setStatus('rate_limited');
        return this.createTestResult(
          false,
          latency,
          'Rate limited',
          'تم تجاوز الحد المسموح',
          'Too many requests'
        );
      } else {
        return this.createTestResult(
          false,
          latency,
          `Error: ${response.status}`,
          `خطأ: ${response.status}`,
          await response.text()
        );
      }
    } catch (error) {
      return this.createTestResult(
        false,
        Date.now() - startTime,
        'Connection failed',
        'فشل الاتصال',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    if (!this.config.apiKey) {
      throw new Error('API key not configured');
    }

    const response = await fetch(`https://api.anthropic.com/v1${endpoint}`, {
      ...options,
      headers: {
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Claude API error: ${response.status}`);
    }

    return response.json();
  }

  async chat(prompt: string, model: string = 'claude-3-haiku-20240307'): Promise<string> {
    const response = await this.makeRequest<any>('/messages', {
      method: 'POST',
      body: JSON.stringify({
        model,
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    return response.content?.[0]?.text || '';
  }
}
















