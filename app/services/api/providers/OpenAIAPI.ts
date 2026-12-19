/**
 * OpenAI API Provider
 * مزود OpenAI
 */

import { BaseAPIProvider, APITestResult, APIConfig, SetupStep } from './BaseAPIProvider';

export class OpenAIAPI extends BaseAPIProvider {
  constructor() {
    super(
      'openai',
      'OpenAI',
      'OpenAI',
      'GPT-4, GPT-4o, and other models for AI analysis',
      'نماذج GPT-4 و GPT-4o للتحليل بالذكاء الاصطناعي',
      'ai',
      'Brain',
      '#00E676',
      'https://openai.com',
      'https://platform.openai.com/docs',
      [
        'GPT-4o for advanced analysis',
        'GPT-4 Turbo for fast responses',
        'Real-time market insights',
        'Multilingual support',
      ],
      [
        'GPT-4o للتحليل المتقدم',
        'GPT-4 Turbo للردود السريعة',
        'رؤى السوق الفورية',
        'دعم متعدد اللغات',
      ],
      true,
      'https://openai.com/pricing'
    );
  }

  protected getSetupSteps(): SetupStep[] {
    return [
      {
        step: 1,
        title: 'Create OpenAI account',
        titleAr: 'أنشئ حساب OpenAI',
        description: 'Go to platform.openai.com and sign up',
        descriptionAr: 'اذهب إلى platform.openai.com وسجّل',
        link: 'https://platform.openai.com/signup',
      },
      {
        step: 2,
        title: 'Add payment method',
        titleAr: 'أضف وسيلة دفع',
        description: 'Add a credit card in Billing section',
        descriptionAr: 'أضف بطاقة ائتمان في قسم الفواتير',
        link: 'https://platform.openai.com/account/billing',
      },
      {
        step: 3,
        title: 'Generate API Key',
        titleAr: 'أنشئ مفتاح API',
        description: 'Go to API Keys and create new key',
        descriptionAr: 'اذهب لـ API Keys وأنشئ مفتاح جديد',
        link: 'https://platform.openai.com/api-keys',
      },
      {
        step: 4,
        title: 'Copy and paste here',
        titleAr: 'انسخ والصق هنا',
        description: 'Paste key starting with sk-...',
        descriptionAr: 'الصق المفتاح الذي يبدأ بـ sk-...',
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
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
        },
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

    const response = await fetch(`https://api.openai.com/v1${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    return response.json();
  }

  async chat(messages: any[], model: string = 'gpt-4o-mini'): Promise<string> {
    const response = await this.makeRequest<any>('/chat/completions', {
      method: 'POST',
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
      }),
    });

    const tokens = response.usage?.total_tokens || 0;
    const cost = this.calculateCost(model, tokens);
    this.recordRequest(true, tokens, cost);

    return response.choices?.[0]?.message?.content || '';
  }

  private calculateCost(model: string, tokens: number): number {
    const rates: Record<string, number> = {
      'gpt-4o': 0.005 / 1000,
      'gpt-4o-mini': 0.00015 / 1000,
      'gpt-4-turbo': 0.01 / 1000,
      'gpt-4': 0.03 / 1000,
    };
    return tokens * (rates[model] || rates['gpt-4o-mini']);
  }
}

