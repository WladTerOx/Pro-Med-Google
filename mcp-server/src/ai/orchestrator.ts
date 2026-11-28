import * as mistral from './providers/mistral.js';
import * as minimax from './providers/minimax.js';
import * as gemini from './providers/gemini.js';
import * as ollama from './providers/ollama.js';

export type AIProvider = 'mistral' | 'minimax' | 'gemini' | 'ollama';

export const PROVIDER_PRIORITY: AIProvider[] = ['mistral', 'minimax', 'gemini', 'ollama'];

export const isProviderAvailable = async (provider: AIProvider): Promise<boolean> => {
  switch (provider) {
    case 'mistral':
      return mistral.isMistralAvailable();
    case 'minimax':
      return minimax.isMiniMaxAvailable();
    case 'gemini':
      return gemini.isGeminiAvailable();
    case 'ollama':
      return ollama.isOllamaAvailable();
    default:
      return false;
  }
};

export const findAvailableProvider = async (): Promise<AIProvider> => {
  for (const provider of PROVIDER_PRIORITY) {
    if (await isProviderAvailable(provider)) {
      return provider;
    }
  }
  throw new Error('ALL_AI_PROVIDERS_UNAVAILABLE');
};

export const executeAiOperation = async <T>(
  operation: (provider: AIProvider) => Promise<T>
): Promise<T> => {
  for (const provider of PROVIDER_PRIORITY) {
    try {
      if (await isProviderAvailable(provider)) {
        return await operation(provider);
      }
    } catch {
      // Try next provider on error
    }
  }
  throw new Error('ALL_AI_PROVIDERS_UNAVAILABLE');
};
