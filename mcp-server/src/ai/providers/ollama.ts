import { config } from '../../config.js';
import {
  TRANSLATE_QUERY_PROMPT,
  OPTIMIZE_QUERY_PROMPT,
  SUMMARIZE_ARTICLE_PROMPT,
  TRANSLATE_TITLES_PROMPT,
} from '../prompts.js';

export const isOllamaAvailable = async (): Promise<boolean> => {
  if (config.VITE_OLLAMA_DISABLED === 'true') {
    return false;
  }
  try {
    const res = await fetch(`${config.OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
};

const callOllamaApi = async (prompt: string, model: string = 'gpt-oss:20b-cloud'): Promise<string> => {
  const res = await fetch(`${config.OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false }),
  });
  if (!res.ok) {
    throw new Error(`Ollama API error: ${res.statusText}`);
  }
  const data: any = await res.json();
  return data.response ? data.response.trim() : '';
};

export const translateQueryToEnglish = async (query: string): Promise<string> => {
  return callOllamaApi(TRANSLATE_QUERY_PROMPT(query));
};

export const optimizeQueryForPubMed = async (longQuery: string): Promise<string> => {
  return callOllamaApi(OPTIMIZE_QUERY_PROMPT(longQuery));
};

export const summarizeArticleForLayperson = async (title: string, abstract: string): Promise<string> => {
  return callOllamaApi(SUMMARIZE_ARTICLE_PROMPT(title, abstract));
};

export const translateTitlesToRussian = async (titles: string[]): Promise<string[]> => {
  const responseText = await callOllamaApi(TRANSLATE_TITLES_PROMPT(titles));
  try {
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch {
    // Fallback if JSON parsing fails
  }
  return titles;
};
