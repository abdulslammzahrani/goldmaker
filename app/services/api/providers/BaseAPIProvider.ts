/**
 * Base API Provider Interface
 * الواجهة الأساسية لجميع مزودي APIs
 */

// ============================================================================
// TYPES
// ============================================================================

export type APICategory = 'ai' | 'market' | 'news' | 'economic';

export type APIStatus = 'connected' | 'disconnected' | 'error' | 'rate_limited' | 'not_configured';

export interface APIConfig {
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
  rateLimit?: number;  // requests per minute
  [key: string]: any;
}

export interface APIUsageStats {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  totalTokens?: number;
  estimatedCost?: number;
  lastRequestAt?: Date;
  dailyRequests: number;
  monthlyRequests: number;
  quotaLimit?: number;
  quotaUsed?: number;
}

export interface APITestResult {
  success: boolean;
  latency: number;  // ms
  message: string;
  messageAr: string;
  error?: string;
  timestamp: Date;
}

export interface SetupStep {
  step: number;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  link?: string;
}

export interface APIEndpoint {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  enabled: boolean;
}

export interface APIProviderInfo {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  category: APICategory;
  icon: string;
  color: string;
  website: string;
  docsUrl: string;
  pricingUrl?: string;
  features: string[];
  featuresAr: string[];
  setupSteps: SetupStep[];
  endpoints?: APIEndpoint[];  // Available endpoints/services
  requiresApiKey: boolean;
  status: APIStatus;
  enabled: boolean;
  usage: APIUsageStats;
  lastTestResult?: APITestResult;
}

// ============================================================================
// BASE PROVIDER ABSTRACT CLASS
// ============================================================================

export abstract class BaseAPIProvider {
  readonly id: string;
  readonly name: string;
  readonly nameAr: string;
  readonly description: string;
  readonly descriptionAr: string;
  readonly category: APICategory;
  readonly icon: string;
  readonly color: string;
  readonly website: string;
  readonly docsUrl: string;
  readonly pricingUrl?: string;
  readonly features: string[];
  readonly featuresAr: string[];
  readonly requiresApiKey: boolean;
  readonly setupSteps: SetupStep[];
  readonly endpoints: APIEndpoint[];

  protected config: APIConfig;
  protected enabled: boolean = false;
  protected status: APIStatus = 'not_configured';
  protected usage: APIUsageStats;
  protected lastTestResult?: APITestResult;

  constructor(
    id: string,
    name: string,
    nameAr: string,
    description: string,
    descriptionAr: string,
    category: APICategory,
    icon: string,
    color: string,
    website: string,
    docsUrl: string,
    features: string[],
    featuresAr: string[],
    requiresApiKey: boolean = true,
    pricingUrl?: string,
    endpoints?: APIEndpoint[]
  ) {
    this.id = id;
    this.name = name;
    this.nameAr = nameAr;
    this.description = description;
    this.descriptionAr = descriptionAr;
    this.category = category;
    this.icon = icon;
    this.color = color;
    this.website = website;
    this.docsUrl = docsUrl;
    this.pricingUrl = pricingUrl;
    this.features = features;
    this.featuresAr = featuresAr;
    this.requiresApiKey = requiresApiKey;
    this.setupSteps = this.getSetupSteps();
    this.endpoints = endpoints || [];
    this.config = {};
    this.usage = this.createEmptyUsage();
  }

  // Override in subclasses to provide specific setup steps
  protected getSetupSteps(): SetupStep[] {
    if (!this.requiresApiKey) {
      return [
        {
          step: 1,
          title: 'No setup required',
          titleAr: 'لا يحتاج إعداد',
          description: 'This API works without an API key',
          descriptionAr: 'هذا الـ API يعمل بدون مفتاح',
        },
        {
          step: 2,
          title: 'Enable the API',
          titleAr: 'فعّل الـ API',
          description: 'Toggle the switch to enable',
          descriptionAr: 'اضغط على زر التفعيل',
        },
      ];
    }
    return [
      {
        step: 1,
        title: 'Create an account',
        titleAr: 'أنشئ حساب',
        description: 'Visit the website and sign up',
        descriptionAr: 'زر الموقع وسجّل حساب جديد',
        link: this.website,
      },
      {
        step: 2,
        title: 'Get API Key',
        titleAr: 'احصل على مفتاح API',
        description: 'Go to API settings and generate a key',
        descriptionAr: 'اذهب لإعدادات API وأنشئ مفتاح',
        link: this.docsUrl,
      },
      {
        step: 3,
        title: 'Add key here',
        titleAr: 'أضف المفتاح هنا',
        description: 'Paste your API key and save',
        descriptionAr: 'الصق المفتاح واحفظ',
      },
      {
        step: 4,
        title: 'Test connection',
        titleAr: 'اختبر الاتصال',
        description: 'Click test to verify',
        descriptionAr: 'اضغط اختبار للتحقق',
      },
    ];
  }

  // Abstract methods - must be implemented by each provider
  abstract testConnection(): Promise<APITestResult>;
  abstract makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T>;

  // Get provider info
  getInfo(): APIProviderInfo {
    return {
      id: this.id,
      name: this.name,
      nameAr: this.nameAr,
      description: this.description,
      descriptionAr: this.descriptionAr,
      category: this.category,
      icon: this.icon,
      color: this.color,
      setupSteps: this.setupSteps,
      endpoints: this.endpoints,
      website: this.website,
      docsUrl: this.docsUrl,
      pricingUrl: this.pricingUrl,
      features: this.features,
      featuresAr: this.featuresAr,
      requiresApiKey: this.requiresApiKey,
      status: this.status,
      enabled: this.enabled,
      usage: this.usage,
      lastTestResult: this.lastTestResult,
    };
  }

  // Configuration
  configure(config: Partial<APIConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.apiKey) {
      this.status = 'disconnected';
    }
  }

  getConfig(): APIConfig {
    return { ...this.config };
  }

  hasApiKey(): boolean {
    return !!this.config.apiKey;
  }

  getMaskedApiKey(): string {
    if (!this.config.apiKey) return '';
    const key = this.config.apiKey;
    if (key.length <= 8) return '****';
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  }

  // Enable/disable
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // Status
  getStatus(): APIStatus {
    return this.status;
  }

  setStatus(status: APIStatus): void {
    this.status = status;
  }

  isConnected(): boolean {
    return this.status === 'connected';
  }

  // Usage tracking
  getUsage(): APIUsageStats {
    return { ...this.usage };
  }

  recordRequest(success: boolean, tokens?: number, cost?: number): void {
    this.usage.totalRequests++;
    this.usage.dailyRequests++;
    this.usage.monthlyRequests++;
    this.usage.lastRequestAt = new Date();

    if (success) {
      this.usage.successfulRequests++;
    } else {
      this.usage.failedRequests++;
    }

    if (tokens) {
      this.usage.totalTokens = (this.usage.totalTokens || 0) + tokens;
    }

    if (cost) {
      this.usage.estimatedCost = (this.usage.estimatedCost || 0) + cost;
    }

    if (this.usage.quotaLimit) {
      this.usage.quotaUsed = (this.usage.quotaUsed || 0) + 1;
    }
  }

  resetDailyUsage(): void {
    this.usage.dailyRequests = 0;
  }

  resetMonthlyUsage(): void {
    this.usage.monthlyRequests = 0;
  }

  // Testing
  async runTest(): Promise<APITestResult> {
    const result = await this.testConnection();
    this.lastTestResult = result;
    this.status = result.success ? 'connected' : 'error';
    return result;
  }

  getLastTestResult(): APITestResult | undefined {
    return this.lastTestResult;
  }

  // Helpers
  protected createEmptyUsage(): APIUsageStats {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      dailyRequests: 0,
      monthlyRequests: 0,
    };
  }

  /**
   * Create a standardized test result with improved error handling
   * 
   * @param success - Whether the connection test succeeded
   * @param latency - Response time in milliseconds
   * @param message - English message
   * @param messageAr - Arabic message
   * @param error - Optional error details
   * @returns APITestResult with standardized format
   */
  protected createTestResult(
    success: boolean,
    latency: number,
    message: string,
    messageAr: string,
    error?: string
  ): APITestResult {
    const result: APITestResult = {
      success,
      latency,
      message,
      messageAr,
      error,
      timestamp: new Date(),
    };

    // Update status based on result
    if (success) {
      this.setStatus('connected');
    } else {
      // Determine specific error status for better error handling
      if (message.includes('Rate limit') || message.includes('rate limit') || message.includes('تجاوز الحد')) {
        this.setStatus('rate_limited');
      } else if (message.includes('not configured') || message.includes('غير مُعَد') || message.includes('API key')) {
        this.setStatus('not_configured');
      } else {
        this.setStatus('error');
      }
    }

    this.lastTestResult = result;
    return result;
  }

  /**
   * Validate API endpoint URL format
   * 
   * @param url - URL to validate
   * @returns true if URL is valid, false otherwise
   */
  protected isValidUrl(url: string): boolean {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /**
   * Get helpful error message with documentation links
   * 
   * @param statusCode - HTTP status code
   * @param apiName - Name of the API
   * @param docsUrl - Optional documentation URL override
   * @returns Helpful error message with troubleshooting info
   */
  protected getErrorMessage(statusCode: number, apiName: string, docsUrl?: string): string {
    const baseMessage = `${apiName} API error: ${statusCode}`;
    const documentationUrl = docsUrl || this.docsUrl;
    
    switch (statusCode) {
      case 401:
      case 403:
        return `${baseMessage}. Invalid or missing API key. Check documentation: ${documentationUrl}`;
      case 429:
        return `${baseMessage}. Rate limit exceeded. Please upgrade your plan or wait before retrying.`;
      case 404:
        return `${baseMessage}. Endpoint not found. Check documentation: ${documentationUrl}`;
      case 500:
      case 502:
      case 503:
        return `${baseMessage}. Server error. The API service may be temporarily unavailable.`;
      default:
        return `${baseMessage}. Check documentation: ${documentationUrl}`;
    }
  }

  // Serialize for storage
  serialize(): Record<string, any> {
    return {
      id: this.id,
      config: this.config,
      enabled: this.enabled,
      usage: this.usage,
    };
  }

  // Restore from storage
  restore(data: Record<string, any>): void {
    if (data.config) {
      this.config = data.config;
      if (data.config.apiKey) {
        this.status = 'disconnected';
      }
    }
    if (data.enabled !== undefined) {
      this.enabled = data.enabled;
    }
    if (data.usage) {
      this.usage = data.usage;
    }
  }
}

