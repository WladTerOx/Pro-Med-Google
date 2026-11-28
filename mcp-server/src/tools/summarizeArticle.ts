import { z } from 'zod';
import { getArticleDetails } from '../ai/pubmed.js';
import { summarizeArticleForLayperson } from '../ai/ops.js';

export const summarizeArticleTool = {
  name: 'summarize_article',
  description: 'Generate a layperson-friendly summary for a scientific medical article given its PMID.',
  schema: {
    pmid: z.string().min(1).describe('PubMed ID (PMID) of the article'),
    lang: z.enum(['ru', 'en']).optional().default('ru').describe('Summary output language'),
  },
  handler: async (args: { pmid: string; lang?: 'ru' | 'en' }) => {
    const details = await getArticleDetails(args.pmid);
    const summary = await summarizeArticleForLayperson(details.title, details.abstract);
    return {
      content: [{ type: 'text' as const, text: summary }],
    };
  },
};
