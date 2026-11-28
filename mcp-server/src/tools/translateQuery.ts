import { z } from 'zod';
import { translateQueryToEnglish } from '../ai/ops.js';

export const translateQueryTool = {
  name: 'translate_query',
  description: 'Translate a non-English search query into English preserving medical terminology.',
  schema: {
    query: z.string().min(1).describe('Query text to translate'),
    target_lang: z.string().optional().default('en').describe('Target language code (default "en")'),
  },
  handler: async (args: { query: string; target_lang?: string }) => {
    if (args.target_lang && args.target_lang !== 'en') {
      return {
        content: [{ type: 'text' as const, text: args.query }],
      };
    }
    const translated = await translateQueryToEnglish(args.query);
    return {
      content: [{ type: 'text' as const, text: translated }],
    };
  },
};
