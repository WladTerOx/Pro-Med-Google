import { z } from 'zod';
import { optimizeQueryForPubMed } from '../ai/ops.js';

export const optimizeQueryTool = {
  name: 'optimize_query',
  description: 'Convert a natural language clinical query or description into an optimized PubMed search string.',
  schema: {
    long_query: z.string().min(1).describe('Long natural language search description or clinical scenario'),
  },
  handler: async (args: { long_query: string }) => {
    const optimized = await optimizeQueryForPubMed(args.long_query);
    return {
      content: [{ type: 'text' as const, text: optimized }],
    };
  },
};
