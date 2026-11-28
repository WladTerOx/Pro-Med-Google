import { GoogleGenAI } from '@google/genai';
import { config } from '../../config.js';
import {
  TRANSLATE_QUERY_PROMPT,
  OPTIMIZE_QUERY_PROMPT,
  SUMMARIZE_ARTICLE_PROMPT,
  TRANSLATE_TITLES_PROMPT,
} from '../prompts.js';

export const isGeminiAvailable = async (): Promise<boolean> => {
  if (!config.VITE_API_KEY) {
    return false;
  }
  try {
    const ai = new GoogleGenAI({ apiKey: config.VITE_API_KEY });
    await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: 'Hello',
    });
    return true;
  } catch (error: any) {
    return false;
  }
};

const callGeminiApi = async (prompt: string, model: string = 'gemini-3.8-flash'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: config.VITE_API_KEY });
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });
  return response.text ? response.text.trim() : '';
};

export const translateQueryToEnglish = async (query: string): Promise<string> => {
  return callGeminiApi(TRANSLATE_QUERY_PROMPT(query));
};

export const optimizeQueryForPubMed = async (longQuery: string): Promise<string> => {
  return callGeminiApi(OPTIMIZE_QUERY_PROMPT(longQuery));
};

export const summarizeArticleForLayperson = async (title: string, abstract: string): Promise<string> => {
  return callGeminiApi(SUMMARIZE_ARTICLE_PROMPT(title, abstract));
};

export const translateTitlesToRussian = async (titles: string[]): Promise<string[]> => {
  const responseText = await callGeminiApi(TRANSLATE_TITLES_PROMPT(titles));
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
