import { executeAiOperation, type AIProvider } from './orchestrator.js';
import * as mistral from './providers/mistral.js';
import * as minimax from './providers/minimax.js';
import * as gemini from './providers/gemini.js';
import * as ollama from './providers/ollama.js';

export const translateQueryToEnglish = async (query: string): Promise<string> => {
  return executeAiOperation((provider: AIProvider) => {
    switch (provider) {
      case 'mistral':
        return mistral.translateQueryToEnglish(query);
      case 'minimax':
        return minimax.translateQueryToEnglish(query);
      case 'gemini':
        return gemini.translateQueryToEnglish(query);
      case 'ollama':
        return ollama.translateQueryToEnglish(query);
    }
  });
};

export const optimizeQueryForPubMed = async (longQuery: string): Promise<string> => {
  return executeAiOperation((provider: AIProvider) => {
    switch (provider) {
      case 'mistral':
        return mistral.optimizeQueryForPubMed(longQuery);
      case 'minimax':
        return minimax.optimizeQueryForPubMed(longQuery);
      case 'gemini':
        return gemini.optimizeQueryForPubMed(longQuery);
      case 'ollama':
        return ollama.optimizeQueryForPubMed(longQuery);
    }
  });
};

export const summarizeArticleForLayperson = async (title: string, abstract: string): Promise<string> => {
  return executeAiOperation((provider: AIProvider) => {
    switch (provider) {
      case 'mistral':
        return mistral.summarizeArticleForLayperson(title, abstract);
      case 'minimax':
        return minimax.summarizeArticleForLayperson(title, abstract);
      case 'gemini':
        return gemini.summarizeArticleForLayperson(title, abstract);
      case 'ollama':
        return ollama.summarizeArticleForLayperson(title, abstract);
    }
  });
};

export const translateTitlesToRussian = async (titles: string[]): Promise<string[]> => {
  return executeAiOperation((provider: AIProvider) => {
    switch (provider) {
      case 'mistral':
        return mistral.translateTitlesToRussian(titles);
      case 'minimax':
        return minimax.translateTitlesToRussian(titles);
      case 'gemini':
        return gemini.translateTitlesToRussian(titles);
      case 'ollama':
        return ollama.translateTitlesToRussian(titles);
    }
  });
};
