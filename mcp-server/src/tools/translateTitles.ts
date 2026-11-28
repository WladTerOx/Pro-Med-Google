import { z } from 'zod';
import { getArticleDetails } from '../ai/pubmed.js';
import { translateTitlesToRussian } from '../ai/ops.js';

export const translateTitlesTool = {
  name: 'translate_titles',
  description: 'Translate a list of article titles (specified by PMIDs) into Russian.',
  schema: {
    pmids: z.array(z.string()).min(1).max(50).describe('List of PubMed IDs (PMIDs) whose titles should be translated'),
    target_lang: z.enum(['ru']).optional().default('ru').describe('Target language code (default "ru")'),
  },
  handler: async (args: { pmids: string[]; target_lang?: 'ru' }) => {
    const titles: string[] = [];
    for (const pmid of args.pmids) {
      const details = await getArticleDetails(pmid);
      titles.push(details.title);
    }
    const translatedTitles = await translateTitlesToRussian(titles);
    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(translatedTitles, null, 2),
        },
      ],
    };
  },
};
