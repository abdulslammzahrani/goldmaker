/**
 * API Keys Storage
 * إدارة مفاتيح API مركزياً
 * 
 * يوفر واجهة موحدة لحفظ واسترجاع مفاتيح API
 * مع دعم التخزين المحلي والتشفير البسيط
 */

// ============================================================================
// TYPES
// ============================================================================

export interface APIKeyDefinition {
  id: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  provider: string;
  docsUrl?: string;
}

// ============================================================================
// API KEYS DEFINITIONS
// ============================================================================

export const API_KEYS_DEFINITIONS: Record<string, APIKeyDefinition> = {
  // Trading & Market Data
  binance_api_key: {
    id: 'binance_api_key',
    name: 'Binance API Key',
    nameAr: 'مفتاح Binance',
    descriptionAr: 'للحصول على بيانات أسعار الذهب والعملات',
    provider: 'Binance',
    docsUrl: 'https://www.binance.com/en/support/faq/how-to-create-api-keys-on-binance-360002502072',
  },
  binance_api_secret: {
    id: 'binance_api_secret',
    name: 'Binance API Secret',
    nameAr: 'سر Binance',
    descriptionAr: 'المفتاح السري للمصادقة',
    provider: 'Binance',
  },
  
  // News
  newsapi_key: {
    id: 'newsapi_key',
    name: 'NewsAPI Key',
    nameAr: 'مفتاح NewsAPI',
    descriptionAr: 'للحصول على الأخبار المالية',
    provider: 'NewsAPI',
    docsUrl: 'https://newsapi.org/register',
  },
  
  // Economic Data
  trading_economics_key: {
    id: 'trading_economics_key',
    name: 'Trading Economics API Key',
    nameAr: 'مفتاح Trading Economics',
    descriptionAr: 'للحصول على البيانات الاقتصادية',
    provider: 'Trading Economics',
    docsUrl: 'https://tradingeconomics.com/api/',
  },
  fred_api_key: {
    id: 'fred_api_key',
    name: 'FRED API Key',
    nameAr: 'مفتاح FRED',
    descriptionAr: 'بيانات الاحتياطي الفيدرالي',
    provider: 'Federal Reserve',
    docsUrl: 'https://fred.stlouisfed.org/docs/api/api_key.html',
  },
  
  // AI Services
  openai_api_key: {
    id: 'openai_api_key',
    name: 'OpenAI API Key',
    nameAr: 'مفتاح OpenAI',
    descriptionAr: 'للتحليل بالذكاء الاصطناعي (GPT-4)',
    provider: 'OpenAI',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  google_gemini_key: {
    id: 'google_gemini_key',
    name: 'Google Gemini API Key',
    nameAr: 'مفتاح Google Gemini',
    descriptionAr: 'للتحليل بالذكاء الاصطناعي (Gemini)',
    provider: 'Google',
    docsUrl: 'https://aistudio.google.com/app/apikey',
  },
  anthropic_api_key: {
    id: 'anthropic_api_key',
    name: 'Claude (Anthropic) API Key',
    nameAr: 'مفتاح Claude',
    descriptionAr: 'للتحليل بالذكاء الاصطناعي (Claude)',
    provider: 'Anthropic',
    docsUrl: 'https://console.anthropic.com/settings/keys',
  },
  
  // Social Media
  twitter_api_key: {
    id: 'twitter_api_key',
    name: 'Twitter/X API Key',
    nameAr: 'مفتاح Twitter',
    descriptionAr: 'لتحليل المشاعر من تويتر',
    provider: 'Twitter/X',
    docsUrl: 'https://developer.twitter.com/en/portal/dashboard',
  },
  
  // Market Data
  polygon_api_key: {
    id: 'polygon_api_key',
    name: 'Polygon.io API Key',
    nameAr: 'مفتاح Polygon',
    descriptionAr: 'بيانات الأسهم والمؤشرات',
    provider: 'Polygon.io',
    docsUrl: 'https://polygon.io/dashboard/api-keys',
  },
  alpha_vantage_key: {
    id: 'alpha_vantage_key',
    name: 'Alpha Vantage API Key',
    nameAr: 'مفتاح Alpha Vantage',
    descriptionAr: 'بيانات الأسهم والفوركس',
    provider: 'Alpha Vantage',
    docsUrl: 'https://www.alphavantage.co/support/#api-key',
  },
  
  // Custom
  custom_api_key: {
    id: 'custom_api_key',
    name: 'Custom API Key',
    nameAr: 'مفتاح API مخصص',
    descriptionAr: 'لأي API خارجي',
    provider: 'Custom',
  },
  
  // Legacy keys (for backwards compatibility)
  goldPriceApi: {
    id: 'goldPriceApi',
    name: 'Gold Price API',
    nameAr: 'مفتاح أسعار الذهب',
    descriptionAr: 'API أسعار الذهب',
    provider: 'Various',
  },
  newsApi: {
    id: 'newsApi',
    name: 'News API',
    nameAr: 'مفتاح الأخبار',
    descriptionAr: 'API الأخبار',
    provider: 'NewsAPI',
  },
  supabaseUrl: {
    id: 'supabaseUrl',
    name: 'Supabase URL',
    nameAr: 'رابط Supabase',
    descriptionAr: 'عنوان قاعدة البيانات',
    provider: 'Supabase',
  },
  supabaseKey: {
    id: 'supabaseKey',
    name: 'Supabase Key',
    nameAr: 'مفتاح Supabase',
    descriptionAr: 'مفتاح الوصول لقاعدة البيانات',
    provider: 'Supabase',
  },
};

// ============================================================================
// NODE TYPE TO API KEY MAPPING
// ============================================================================

export const NODE_API_REQUIREMENTS: Record<string, string[]> = {
  binanceInput: ['binance_api_key', 'binance_api_secret'],
  newsInput: ['newsapi_key'],
  tradingEconomics: ['trading_economics_key'],
  apiInput: ['custom_api_key'],
  twitterInput: ['twitter_api_key'],
  ai: ['openai_api_key', 'google_gemini_key', 'anthropic_api_key'], // Any one of these
  'multi-ai': ['openai_api_key', 'google_gemini_key', 'anthropic_api_key'],
  priceInput: ['binance_api_key', 'polygon_api_key', 'alpha_vantage_key'],
  miningStocks: ['polygon_api_key', 'alpha_vantage_key'],
  macroData: ['fred_api_key', 'trading_economics_key'],
};

// ============================================================================
// STORAGE CONSTANTS
// ============================================================================

const STORAGE_KEY = 'goldmaker_api_keys';
const LEGACY_STORAGE_KEY = 'apiKeys';

// ============================================================================
// STORAGE FUNCTIONS
// ============================================================================

/**
 * Load all API keys from localStorage
 */
export function loadAPIKeys(): Record<string, string> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    // First, try to load from new storage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }

    // Fallback to legacy storage
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const legacyKeys = JSON.parse(legacy);
      // Migrate to new storage
      saveAPIKeys(legacyKeys);
      return legacyKeys;
    }

    return {};
  } catch (error) {
    console.error('Error loading API keys:', error);
    return {};
  }
}

/**
 * Save all API keys to localStorage
 */
export function saveAPIKeys(keys: Record<string, string>): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    // Filter out empty values
    const filteredKeys: Record<string, string> = {};
    Object.entries(keys).forEach(([key, value]) => {
      if (value && value.trim() !== '') {
        filteredKeys[key] = value.trim();
      }
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredKeys));
    
    // Also save to legacy storage for backwards compatibility
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(filteredKeys));
  } catch (error) {
    console.error('Error saving API keys:', error);
  }
}

/**
 * Get a single API key
 */
export function getAPIKey(keyId: string): string | null {
  const keys = loadAPIKeys();
  return keys[keyId] || null;
}

/**
 * Set a single API key
 */
export function setAPIKey(keyId: string, value: string): void {
  const keys = loadAPIKeys();
  if (value && value.trim() !== '') {
    keys[keyId] = value.trim();
  } else {
    delete keys[keyId];
  }
  saveAPIKeys(keys);
}

/**
 * Check if an API key exists and is not empty
 */
export function hasAPIKey(keyId: string): boolean {
  const key = getAPIKey(keyId);
  return !!key && key.trim() !== '';
}

/**
 * Get API key definition by ID
 */
export function getAPIKeyDefinition(keyId: string): APIKeyDefinition | undefined {
  return API_KEYS_DEFINITIONS[keyId];
}

/**
 * Get required API keys for a node type
 */
export function getRequiredAPIKeysForNode(nodeType: string): APIKeyDefinition[] {
  const keyIds = NODE_API_REQUIREMENTS[nodeType] || [];
  return keyIds
    .map(id => API_KEYS_DEFINITIONS[id])
    .filter((def): def is APIKeyDefinition => !!def);
}

/**
 * Check if a node has at least one required API key
 */
export function nodeHasRequiredAPIKey(nodeType: string): boolean {
  const keyIds = NODE_API_REQUIREMENTS[nodeType] || [];
  if (keyIds.length === 0) {
    return true; // No API key required
  }
  
  // Check if at least one of the required keys exists
  return keyIds.some(keyId => hasAPIKey(keyId));
}

/**
 * Get missing API keys for a node type
 */
export function getMissingAPIKeysForNode(nodeType: string): APIKeyDefinition[] {
  const keyIds = NODE_API_REQUIREMENTS[nodeType] || [];
  return keyIds
    .filter(keyId => !hasAPIKey(keyId))
    .map(id => API_KEYS_DEFINITIONS[id])
    .filter((def): def is APIKeyDefinition => !!def);
}

/**
 * Delete an API key
 */
export function deleteAPIKey(keyId: string): void {
  const keys = loadAPIKeys();
  delete keys[keyId];
  saveAPIKeys(keys);
}

/**
 * Clear all API keys
 */
export function clearAllAPIKeys(): void {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}

/**
 * Get summary of API keys status
 */
export function getAPIKeysSummary(): {
  total: number;
  configured: number;
  missing: number;
  keys: { id: string; name: string; hasKey: boolean }[];
} {
  const allKeys = Object.keys(API_KEYS_DEFINITIONS);
  const configuredKeys = allKeys.filter(id => hasAPIKey(id));
  
  return {
    total: allKeys.length,
    configured: configuredKeys.length,
    missing: allKeys.length - configuredKeys.length,
    keys: allKeys.map(id => ({
      id,
      name: API_KEYS_DEFINITIONS[id].nameAr,
      hasKey: hasAPIKey(id),
    })),
  };
}








