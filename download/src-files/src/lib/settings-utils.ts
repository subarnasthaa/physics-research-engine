import type { AIProvider, SettingsState } from '@/store/settings';

const PROVIDER_ENDPOINTS: Record<AIProvider, (apiUrl?: string) => string> = {
  'z-ai': () => 'https://api.openai.com/v1',
  'openai': () => 'https://api.openai.com/v1',
  'anthropic': () => 'https://api.anthropic.com/v1',
  'custom': (apiUrl) => apiUrl || '',
};

const DEFAULT_MODELS: Record<AIProvider, string> = {
  'z-ai': 'glm-4-flash',
  'openai': 'gpt-4o-mini',
  'anthropic': 'claude-3-haiku-20240307',
  'custom': '',
};

/**
 * Returns the API endpoint URL for a given provider.
 */
export function getAIApiEndpoint(provider: AIProvider, apiUrl?: string): string {
  return PROVIDER_ENDPOINTS[provider](apiUrl);
}

/**
 * Checks whether AI features are properly configured and usable.
 */
export function isAIConfigured(settings: Pick<SettingsState, 'aiProvider' | 'aiApiKey' | 'aiApiUrl'>): boolean {
  if (settings.aiProvider === 'z-ai') {
    // z-ai uses z-ai-web-dev-sdk internally, no API key needed from user
    return true;
  }
  if (settings.aiProvider === 'custom') {
    return !!(settings.aiApiKey && settings.aiApiUrl);
  }
  return !!settings.aiApiKey;
}

/**
 * Returns the default model name for a given provider.
 */
export function getDefaultModel(provider: AIProvider): string {
  return DEFAULT_MODELS[provider];
}

/**
 * Masks an API key for display, e.g. "sk-...abc".
 */
export function formatApiKeyForDisplay(key: string): string {
  if (!key || key.length < 8) {
    return key ? '••••••••' : '';
  }
  const prefix = key.slice(0, 3);
  const suffix = key.slice(-3);
  return `${prefix}...${suffix}`;
}

/**
 * Exports settings as a JSON string (strips sensitive data).
 */
export function exportSettingsJSON(settings: SettingsState): string {
  const { aiApiKey, ...safeSettings } = settings;
  return JSON.stringify({ ...safeSettings, aiApiKey: aiApiKey ? '••••••••' : '' }, null, 2);
}

/**
 * Returns the list of supported AI providers with labels.
 */
export const AI_PROVIDER_OPTIONS: { value: AIProvider; label: string; description: string }[] = [
  { value: 'z-ai', label: 'Z.ai (Built-in)', description: 'Free built-in AI, no key required' },
  { value: 'openai', label: 'OpenAI', description: 'GPT-4o, GPT-4o-mini, etc.' },
  { value: 'anthropic', label: 'Anthropic', description: 'Claude 3.5, Claude 3, etc.' },
  { value: 'custom', label: 'Custom', description: 'OpenAI-compatible custom endpoint' },
];