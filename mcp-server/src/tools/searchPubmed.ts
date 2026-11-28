import { z } from 'zod';
import { searchPubmed } from '../ai/pubmed.js';

export const searchPubmedTool = {
  name: 'search_pubmed',
  description: 'Search PubMed for medical articles using query terms or MeSH terms.',
  schema: {
    query: z.string().min(1).describe('Search query string (e.g. "cardiovascular diabetes" or MeSH terms)'),
    max_results: z.number().int().min(1).max(50).optional().default(10).describe('Maximum number of articles to return (1-50, default 10)'),
  },
  handler: async (args: { query: string; max_results?: number }) => {
    const results = await searchPubmed(args.query, args.max_results || 10);
    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(results, null, 2),
        },
      ],
    };
  },
};
