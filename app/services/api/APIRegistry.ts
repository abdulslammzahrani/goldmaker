/**
 * API Registry
 * سجل مركزي لجميع مزودي APIs
 */

import { BaseAPIProvider, APICategory, APIProviderInfo, APIStatus } from './providers/BaseAPIProvider';

// ============================================================================
// STORAGE KEY
// ============================================================================

const STORAGE_KEY = 'goldmaker_api_registry';

// ============================================================================
// TYPES
// ============================================================================

export interface APIRegistryConfig {
  autoTestOnStartup: boolean;
  testInterval: number;  // minutes, 0 = disabled
  usageResetTime: string;  // HH:MM for daily reset
}

// ============================================================================
// REGISTRY CLASS
// ============================================================================

class APIRegistryClass {
  private providers: Map<string, BaseAPIProvider> = new Map();
  private config: APIRegistryConfig;
  private listeners: Set<() => void> = new Set();
  private testIntervalId?: NodeJS.Timeout;

  constructor() {
    this.config = {
      autoTestOnStartup: true,
      testInterval: 0,
      usageResetTime: '00:00',
    };
  }

  // Register a provider
  register(provider: BaseAPIProvider): void {
    this.providers.set(provider.id, provider);
    
    // Restore saved state
    const saved = this.loadProviderState(provider.id);
    if (saved) {
      provider.restore(saved);
    }
  }

  // Unregister a provider
  unregister(id: string): boolean {
    return this.providers.delete(id);
  }

  // Get a specific provider
  getProvider<T extends BaseAPIProvider>(id: string): T | undefined {
    return this.providers.get(id) as T | undefined;
  }

  // Get all providers
  getAllProviders(): BaseAPIProvider[] {
    return Array.from(this.providers.values());
  }

  // Get providers by category
  getProvidersByCategory(category: APICategory): BaseAPIProvider[] {
    return this.getAllProviders().filter(p => p.category === category);
  }

  // Get enabled providers
  getEnabledProviders(): BaseAPIProvider[] {
    return this.getAllProviders().filter(p => p.isEnabled());
  }

  // Get connected providers
  getConnectedProviders(): BaseAPIProvider[] {
    return this.getAllProviders().filter(p => p.isConnected());
  }

  // Get all provider info
  getProvidersInfo(): APIProviderInfo[] {
    return this.getAllProviders().map(p => p.getInfo());
  }

  // Get providers info by category
  getProvidersInfoByCategory(): Record<APICategory, APIProviderInfo[]> {
    return {
      ai: this.getProvidersByCategory('ai').map(p => p.getInfo()),
      market: this.getProvidersByCategory('market').map(p => p.getInfo()),
      news: this.getProvidersByCategory('news').map(p => p.getInfo()),
      economic: this.getProvidersByCategory('economic').map(p => p.getInfo()),
    };
  }

  // Configure a provider
  configureProvider(id: string, config: Record<string, any>): boolean {
    const provider = this.providers.get(id);
    if (!provider) return false;

    provider.configure(config);
    this.saveProviderState(provider);
    this.notifyListeners();
    return true;
  }

  // Enable/disable a provider
  setProviderEnabled(id: string, enabled: boolean): boolean {
    const provider = this.providers.get(id);
    if (!provider) return false;

    provider.setEnabled(enabled);
    this.saveProviderState(provider);
    this.notifyListeners();
    return true;
  }

  // Test a specific provider
  async testProvider(id: string): Promise<boolean> {
    const provider = this.providers.get(id);
    if (!provider) return false;

    const result = await provider.runTest();
    this.saveProviderState(provider);
    this.notifyListeners();
    return result.success;
  }

  // Test all configured providers
  async testAllProviders(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};

    const promises = this.getAllProviders()
      .filter(p => p.hasApiKey())
      .map(async (provider) => {
        const result = await provider.runTest();
        results[provider.id] = result.success;
        this.saveProviderState(provider);
      });

    await Promise.all(promises);
    this.notifyListeners();
    return results;
  }

  // Get summary stats
  getSummary(): {
    total: number;
    configured: number;
    enabled: number;
    connected: number;
    byCategory: Record<APICategory, number>;
  } {
    const all = this.getAllProviders();
    return {
      total: all.length,
      configured: all.filter(p => p.hasApiKey()).length,
      enabled: all.filter(p => p.isEnabled()).length,
      connected: all.filter(p => p.isConnected()).length,
      byCategory: {
        ai: this.getProvidersByCategory('ai').length,
        market: this.getProvidersByCategory('market').length,
        news: this.getProvidersByCategory('news').length,
        economic: this.getProvidersByCategory('economic').length,
      },
    };
  }

  // Subscribe to changes
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  // Storage
  private loadProviderState(id: string): Record<string, any> | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        return data[id] || null;
      }
    } catch (e) {
      console.error('Failed to load API registry:', e);
    }
    return null;
  }

  private saveProviderState(provider: BaseAPIProvider): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const data = saved ? JSON.parse(saved) : {};
      data[provider.id] = provider.serialize();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save API registry:', e);
    }
  }

  // Save all providers
  saveAll(): void {
    this.getAllProviders().forEach(provider => {
      this.saveProviderState(provider);
    });
  }

  // Export configuration
  exportConfig(): string {
    const config: Record<string, any> = {};
    this.getAllProviders().forEach(provider => {
      config[provider.id] = provider.serialize();
    });
    return JSON.stringify(config, null, 2);
  }

  // Import configuration
  importConfig(json: string): boolean {
    try {
      const data = JSON.parse(json);
      Object.entries(data).forEach(([id, state]) => {
        const provider = this.providers.get(id);
        if (provider && typeof state === 'object' && state !== null) {
          provider.restore(state as Record<string, any>);
        }
      });
      this.saveAll();
      this.notifyListeners();
      return true;
    } catch (e) {
      console.error('Failed to import config:', e);
      return false;
    }
  }

  // Reset all
  reset(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.providers.forEach(provider => {
      provider.configure({});
      provider.setEnabled(false);
    });
    this.notifyListeners();
  }

  // Auto-test interval
  startAutoTest(intervalMinutes: number): void {
    this.stopAutoTest();
    if (intervalMinutes > 0) {
      this.testIntervalId = setInterval(
        () => this.testAllProviders(),
        intervalMinutes * 60 * 1000
      );
    }
  }

  stopAutoTest(): void {
    if (this.testIntervalId) {
      clearInterval(this.testIntervalId);
      this.testIntervalId = undefined;
    }
  }

  // Configuration
  getConfig(): APIRegistryConfig {
    return { ...this.config };
  }

  setConfig(config: Partial<APIRegistryConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (config.testInterval !== undefined) {
      this.startAutoTest(config.testInterval);
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let registryInstance: APIRegistryClass | null = null;

export function getAPIRegistry(): APIRegistryClass {
  if (!registryInstance) {
    registryInstance = new APIRegistryClass();
  }
  return registryInstance;
}

export { APIRegistryClass };
















