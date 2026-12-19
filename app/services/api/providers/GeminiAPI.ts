/**
 * Google Gemini API Provider
 * مزود Google Gemini
 */

import { BaseAPIProvider, APITestResult, SetupStep } from './BaseAPIProvider';

export class GeminiAPI extends BaseAPIProvider {
  constructor() {
    super(
      'gemini',
      'Google Gemini',
      'جوجل جيميناي',
      'Gemini Pro and Flash models for AI analysis',
      'نماذج Gemini Pro و Flash للتحليل بالذكاء الاصطناعي',
      'ai',
      'Sparkles',
      '#4285F4',
      'https://ai.google.dev',
      'https://ai.google.dev/docs',
      [
        'Gemini 1.5 Pro for complex tasks',
        'Gemini 1.5 Flash for speed',
        'Large context window',
        'Free tier available',
      ],
      [
        'Gemini 1.5 Pro للمهام المعقدة',
        'Gemini 1.5 Flash للسرعة',
        'نافذة سياق كبيرة',
        'طبقة مجانية متاحة',
      ],
      true,
      'https://ai.google.dev/pricing'
    );
  }

  protected getSetupSteps(): SetupStep[] {
    return [
      {
        step: 1,
        title: 'Go to Google AI Studio',
        titleAr: 'اذهب لـ Google AI Studio',
        description: 'Visit aistudio.google.com',
        descriptionAr: 'زر aistudio.google.com',
        link: 'https://aistudio.google.com',
      },
      {
        step: 2,
        title: 'Sign in with Google',
        titleAr: 'سجّل بحساب Google',
        description: 'Use your Google account',
        descriptionAr: 'استخدم حساب Google الخاص بك',
      },
      {
        step: 3,
        title: 'Get API Key',
        titleAr: 'احصل على مفتاح API',
        description: 'Click "Get API Key" button',
        descriptionAr: 'اضغط زر "Get API Key"',
        link: 'https://aistudio.google.com/app/apikey',
      },
      {
        step: 4,
        title: 'Copy and paste here',
        titleAr: 'انسخ والصق هنا',
        description: 'Free tier: 60 requests/minute',
        descriptionAr: 'مجاني: 60 طلب/دقيقة',
      },
    ];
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
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${this.config.apiKey}`
      );

      const latency = Date.now() - startTime;

      if (response.ok) {
        return this.createTestResult(
          true,
          latency,
          `Connected successfully (${latency}ms)`,
          `متصل بنجاح (${latency}ms)`
        );
      } else if (response.status === 400 || response.status === 403) {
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

    const url = `https://generativelanguage.googleapis.com/v1beta${endpoint}?key=${this.config.apiKey}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    return response.json();
  }

  async generate(prompt: string, model: string = 'gemini-1.5-flash'): Promise<string> {
    const response = await this.makeRequest<any>(`/models/${model}:generateContent`, {
      method: 'POST',
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        },
      }),
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
}

