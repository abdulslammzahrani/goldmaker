/**
 * AI Provider Registry
 * سجل مزودي الذكاء الاصطناعي
 */

import { BaseAIProvider, AIProviderConfig, ProviderStatus } from './providers/BaseAIProvider';
import { OpenAIProvider } from './providers/OpenAIProvider';
import { GeminiProvider } from './providers/GeminiProvider';
import { ClaudeProvider } from './providers/ClaudeProvider';
import { OllamaProvider } from './providers/OllamaProvider';

// ============================================================================
// TYPES
// ============================================================================

export interface ProviderInfo {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  color: string;
  enabled: boolean;
  weight: number;
  status: ProviderStatus;
  historicalAccuracy: number;
  totalCalls: number;
  successfulCalls: number;
}

export interface RegistryConfig {
  openai?: AIProviderConfig;
  gemini?: AIProviderConfig;
  claude?: AIProviderConfig;
  ollama?: AIProviderConfig;
}

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEY = 'goldmaker_ai_providers';

// ============================================================================
// REGISTRY CLASS
// ============================================================================

class AIProviderRegistryClass {
  private providers: Map<string, BaseAIProvider> = new Map();
  private initialized: boolean = false;

  constructor() {
    this.initializeProviders();
  }

  private initializeProviders(): void {
    // Load saved configs
    const savedConfig = this.loadSavedConfig();

    // Initialize all providers
    this.providers.set('openai', new OpenAIProvider(savedConfig.openai));
    this.providers.set('gemini', new GeminiProvider(savedConfig.gemini));
    this.providers.set('claude', new ClaudeProvider(savedConfig.claude));
    this.providers.set('ollama', new OllamaProvider(savedConfig.ollama));

    this.initialized = true;
  }

  private loadSavedConfig(): RegistryConfig {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load AI provider config:', e);
    }
    return {};
  }

  private saveConfig(): void {
    const config: RegistryConfig = {};
    
    this.providers.forEach((provider, id) => {
      (config as any)[id] = provider.getConfig();
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }

  // Get a specific provider
  getProvider(id: string): BaseAIProvider | undefined {
    return this.providers.get(id);
  }

  // Get all providers
  getAllProviders(): BaseAIProvider[] {
    return Array.from(this.providers.values());
  }

  // Get enabled providers
  getEnabledProviders(): BaseAIProvider[] {
    return this.getAllProviders().filter(p => p.isEnabled());
  }

  // Get active providers (enabled + available)
  async getActiveProviders(): Promise<BaseAIProvider[]> {
    const enabled = this.getEnabledProviders();
    const active: BaseAIProvider[] = [];

    await Promise.all(
      enabled.map(async (provider) => {
        const isAvailable = await provider.checkAvailability();
        if (isAvailable) {
          active.push(provider);
        }
      })
    );

    return active;
  }

  // Get all provider info
  getProvidersInfo(): ProviderInfo[] {
    return this.getAllProviders().map(p => p.getInfo());
  }

  // Configure a provider
  configureProvider(id: string, config: Partial<AIProviderConfig>): boolean {
    const provider = this.providers.get(id);
    if (!provider) return false;

    provider.updateConfig(config);
    this.saveConfig();
    return true;
  }

  // Enable/disable a provider
  setProviderEnabled(id: string, enabled: boolean): boolean {
    const provider = this.providers.get(id);
    if (!provider) return false;

    provider.setEnabled(enabled);
    this.saveConfig();
    return true;
  }

  // Set provider weight
  setProviderWeight(id: string, weight: number): boolean {
    const provider = this.providers.get(id);
    if (!provider) return false;

    provider.setWeight(weight);
    this.saveConfig();
    return true;
  }

  // Check all provider availability
  async checkAllAvailability(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};

    await Promise.all(
      this.getAllProviders().map(async (provider) => {
        results[provider.id] = await provider.checkAvailability();
      })
    );

    return results;
  }

  // Register a new custom provider
  registerProvider(provider: BaseAIProvider): void {
    this.providers.set(provider.id, provider);
  }

  // Unregister a provider
  unregisterProvider(id: string): boolean {
    return this.providers.delete(id);
  }

  // Update provider accuracy based on result
  updateProviderAccuracy(id: string, wasCorrect: boolean): void {
    const provider = this.providers.get(id);
    if (provider) {
      provider.updateAccuracy(wasCorrect);
      this.saveConfig();
    }
  }

  // Reset all providers
  resetAll(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.providers.clear();
    this.initializeProviders();
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let registryInstance: AIProviderRegistryClass | null = null;

export function getAIProviderRegistry(): AIProviderRegistryClass {
  if (!registryInstance) {
    registryInstance = new AIProviderRegistryClass();
  }
  return registryInstance;
}

export { AIProviderRegistryClass };
















