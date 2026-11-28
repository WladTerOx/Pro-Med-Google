import { z } from 'zod';
import { getArticleDetails } from '../ai/pubmed.js';

export const getArticleDetailsTool = {
  name: 'get_article_details',
  description: 'Retrieve full article metadata and abstract for a specific PubMed ID (PMID).',
  schema: {
    pmid: z.string().min(1).describe('PubMed ID (PMID) of the article'),
  },
  handler: async (args: { pmid: string }) => {
    const details = await getArticleDetails(args.pmid);
    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(details, null, 2),
        },
      ],
    };
  },
};
