/**
 * Ollama API Provider (Local LLM)
 * مزود Ollama المحلي
 */

import { BaseAPIProvider, APITestResult } from './BaseAPIProvider';

export class OllamaAPI extends BaseAPIProvider {
  constructor() {
    super(
      'ollama',
      'Ollama (Local)',
      'أولاما (محلي)',
      'Run LLMs locally - no API key needed',
      'تشغيل نماذج الذكاء الاصطناعي محلياً - بدون مفتاح API',
      'ai',
      'Server',
      '#14B8A6',
      'https://ollama.ai',
      'https://github.com/ollama/ollama',
      [
        'Free and private',
        'No API key needed',
        'Many models available',
        'Runs on your hardware',
      ],
      [
        'مجاني وخاص',
        'لا يحتاج مفتاح API',
        'عدة نماذج متاحة',
        'يعمل على جهازك',
      ],
      false  // No API key required
    );

    // Default config
    this.config = {
      baseUrl: 'http://localhost:11434',
    };
  }

  async testConnection(): Promise<APITestResult> {
    const baseUrl = this.config.baseUrl || 'http://localhost:11434';
    const startTime = Date.now();

    try {
      const response = await fetch(`${baseUrl}/api/tags`);

      const latency = Date.now() - startTime;

      if (response.ok) {
        const data = await response.json();
        const modelCount = data.models?.length || 0;
        return this.createTestResult(
          true,
          latency,
          `Connected (${modelCount} models available)`,
          `متصل (${modelCount} نموذج متاح)`
        );
      }

      return this.createTestResult(
        false,
        latency,
        'Ollama not running',
        'Ollama غير مشغّل',
        'Make sure Ollama is running on your machine'
      );
    } catch (error) {
      return this.createTestResult(
        false,
        Date.now() - startTime,
        'Connection failed',
        'فشل الاتصال',
        'Is Ollama running? Try: ollama serve'
      );
    }
  }

  async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const baseUrl = this.config.baseUrl || 'http://localhost:11434';
    
    const response = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    return response.json();
  }

  async getModels(): Promise<string[]> {
    const data = await this.makeRequest<any>('/api/tags');
    return data.models?.map((m: any) => m.name) || [];
  }

  async generate(prompt: string, model: string = 'llama2'): Promise<string> {
    const response = await this.makeRequest<any>('/api/generate', {
      method: 'POST',
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
    });

    return response.response || '';
  }
}
















