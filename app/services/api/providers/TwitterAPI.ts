/**
 * Twitter/X API Provider
 * مزود Twitter للمشاعر الفورية
 * 
 * الغرض: News Velocity - قياس سرعة انتشار الأخبار
 */

import { BaseAPIProvider, APITestResult, SetupStep } from './BaseAPIProvider';

export class TwitterAPI extends BaseAPIProvider {
  constructor() {
    super(
      'twitter',
      'Twitter/X',
      'تويتر/إكس',
      'Real-time social sentiment and news velocity tracking',
      'تتبع المشاعر الاجتماعية وسرعة انتشار الأخبار',
      'news',
      'Twitter',
      '#1DA1F2',
      'https://twitter.com',
      'https://developer.twitter.com/en/docs',
      [
        'Real-time tweet monitoring',
        'News velocity measurement',
        'Trending topics for gold',
        'Sentiment velocity tracking',
      ],
      [
        'مراقبة التغريدات الفورية',
        'قياس سرعة انتشار الأخبار',
        'المواضيع الرائجة للذهب',
        'تتبع سرعة المشاعر',
      ],
      true,
      'https://developer.twitter.com/en/portal/products'
    );
  }

  protected getSetupSteps(): SetupStep[] {
    return [
      {
        step: 1,
        title: 'Apply for Developer account',
        titleAr: 'قدّم طلب حساب مطور',
        description: 'Go to developer.twitter.com',
        descriptionAr: 'اذهب لـ developer.twitter.com',
        link: 'https://developer.twitter.com/en/portal/petition/essential/basic-info',
      },
      {
        step: 2,
        title: 'Create a Project',
        titleAr: 'أنشئ مشروع',
        description: 'Set up a new project in dashboard',
        descriptionAr: 'أعد مشروع جديد في لوحة التحكم',
        link: 'https://developer.twitter.com/en/portal/projects-and-apps',
      },
      {
        step: 3,
        title: 'Generate Bearer Token',
        titleAr: 'أنشئ Bearer Token',
        description: 'Go to Keys and tokens section',
        descriptionAr: 'اذهب لقسم Keys and tokens',
      },
      {
        step: 4,
        title: 'Paste Bearer Token',
        titleAr: 'الصق Bearer Token',
        description: 'Used for news velocity tracking',
        descriptionAr: 'يُستخدم لتتبع سرعة الأخبار',
      },
    ];
  }

  async testConnection(): Promise<APITestResult> {
    if (!this.config.apiKey) {
      return this.createTestResult(
        false,
        0,
        'API key (Bearer Token) not configured',
        'مفتاح API (Bearer Token) غير مُعَد'
      );
    }

    const startTime = Date.now();

    try {
      // Test with a simple search
      const response = await fetch(
        'https://api.twitter.com/2/tweets/search/recent?query=gold%20price&max_results=10',
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
          },
        }
      );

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
          'Invalid Bearer Token',
          'Bearer Token غير صالح',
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

    const response = await fetch(`https://api.twitter.com/2${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    this.recordRequest(response.ok);

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.status}`);
    }

    return response.json();
  }

  // Search recent tweets about gold
  async searchGoldTweets(maxResults: number = 100): Promise<{
    tweets: Array<{
      id: string;
      text: string;
      createdAt: string;
      metrics: {
        retweets: number;
        likes: number;
        replies: number;
      };
    }>;
    meta: {
      resultCount: number;
      newestId: string;
      oldestId: string;
    };
  }> {
    const query = encodeURIComponent('gold price OR XAUUSD OR #gold -is:retweet lang:en');
    const data = await this.makeRequest<any>(
      `/tweets/search/recent?query=${query}&max_results=${maxResults}&tweet.fields=created_at,public_metrics`
    );

    return {
      tweets: (data.data || []).map((tweet: any) => ({
        id: tweet.id,
        text: tweet.text,
        createdAt: tweet.created_at,
        metrics: {
          retweets: tweet.public_metrics?.retweet_count || 0,
          likes: tweet.public_metrics?.like_count || 0,
          replies: tweet.public_metrics?.reply_count || 0,
        },
      })),
      meta: data.meta || {},
    };
  }

  // Calculate news velocity (tweets per minute)
  async calculateNewsVelocity(minutes: number = 5): Promise<{
    velocity: number;
    totalTweets: number;
    sentiment: 'bullish' | 'bearish' | 'neutral';
    topKeywords: string[];
  }> {
    const data = await this.searchGoldTweets(100);
    
    // Simple velocity calculation
    const velocity = data.meta.resultCount / minutes;
    
    // Simple sentiment analysis based on keywords
    const bullishKeywords = ['up', 'high', 'rally', 'buy', 'bullish', 'safe haven', 'inflation'];
    const bearishKeywords = ['down', 'low', 'crash', 'sell', 'bearish', 'rate hike'];
    
    let bullishCount = 0;
    let bearishCount = 0;
    
    data.tweets.forEach(tweet => {
      const text = tweet.text.toLowerCase();
      bullishKeywords.forEach(kw => { if (text.includes(kw)) bullishCount++; });
      bearishKeywords.forEach(kw => { if (text.includes(kw)) bearishCount++; });
    });
    
    let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';
    if (bullishCount > bearishCount * 1.5) sentiment = 'bullish';
    else if (bearishCount > bullishCount * 1.5) sentiment = 'bearish';
    
    return {
      velocity,
      totalTweets: data.meta.resultCount,
      sentiment,
      topKeywords: ['gold', 'price', 'XAUUSD'],
    };
  }

  // Get trending topics related to gold/finance
  async getFinanceTrends(): Promise<Array<{
    name: string;
    tweetVolume: number;
  }>> {
    // Twitter v2 doesn't have direct trends endpoint for free tier
    // This would require elevated access
    return [
      { name: '#Gold', tweetVolume: 0 },
      { name: '#XAUUSD', tweetVolume: 0 },
    ];
  }
}

