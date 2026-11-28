import { config } from '../../config.js';
import {
  TRANSLATE_QUERY_PROMPT,
  OPTIMIZE_QUERY_PROMPT,
  SUMMARIZE_ARTICLE_PROMPT,
  TRANSLATE_TITLES_PROMPT,
} from '../prompts.js';

export const isMiniMaxAvailable = async (): Promise<boolean> => {
  const key = config.VITE_MINIMAX_API_KEY;
  if (!key || key.startsWith('MINIMAX_REPLACE_ME')) {
    return false;
  }
  try {
    const res = await fetch('https://api.minimax.io/v1/models', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key}`,
      },
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
};

const stripThinking = (text: string): string => {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
};

const callMiniMaxApi = async (prompt: string, model: string = 'MiniMax-M3.1-Flash'): Promise<string> => {
  const key = config.VITE_MINIMAX_API_KEY;
  const res = await fetch('https://api.minimax.io/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) {
    throw new Error(`MiniMax API error: ${res.statusText}`);
  }
  const data: any = await res.json();
  const rawContent = data.choices?.[0]?.message?.content || '';
  return stripThinking(rawContent);
};

export const translateQueryToEnglish = async (query: string): Promise<string> => {
  return callMiniMaxApi(TRANSLATE_QUERY_PROMPT(query));
};

export const optimizeQueryForPubMed = async (longQuery: string): Promise<string> => {
  return callMiniMaxApi(OPTIMIZE_QUERY_PROMPT(longQuery));
};

export const summarizeArticleForLayperson = async (title: string, abstract: string): Promise<string> => {
  return callMiniMaxApi(SUMMARIZE_ARTICLE_PROMPT(title, abstract));
};

export const translateTitlesToRussian = async (titles: string[]): Promise<string[]> => {
  const responseText = await callMiniMaxApi(TRANSLATE_TITLES_PROMPT(titles));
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
