import { config } from '../../config.js';
import {
  TRANSLATE_QUERY_PROMPT,
  OPTIMIZE_QUERY_PROMPT,
  SUMMARIZE_ARTICLE_PROMPT,
  TRANSLATE_TITLES_PROMPT,
} from '../prompts.js';

export const isMistralAvailable = async (): Promise<boolean> => {
  if (!config.MISTRAL_API_KEY) {
    return false;
  }
  try {
    const res = await fetch('https://api.mistral.ai/v1/models', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${config.MISTRAL_API_KEY}`,
      },
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
};

const callMistralApi = async (prompt: string, model: string = 'mistral-small-latest'): Promise<string> => {
  const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    throw new Error(`Mistral API error: ${res.statusText}`);
  }
  const data: any = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
};

export const translateQueryToEnglish = async (query: string): Promise<string> => {
  return callMistralApi(TRANSLATE_QUERY_PROMPT(query));
};

export const optimizeQueryForPubMed = async (longQuery: string): Promise<string> => {
  return callMistralApi(OPTIMIZE_QUERY_PROMPT(longQuery));
};

export const summarizeArticleForLayperson = async (title: string, abstract: string): Promise<string> => {
  return callMistralApi(SUMMARIZE_ARTICLE_PROMPT(title, abstract));
};

export const translateTitlesToRussian = async (titles: string[]): Promise<string[]> => {
  const responseText = await callMistralApi(TRANSLATE_TITLES_PROMPT(titles));
  try {
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch {
    // Fallback if parsing fails
  }
  return titles;
};
