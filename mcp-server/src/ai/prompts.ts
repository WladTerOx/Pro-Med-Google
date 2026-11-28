export const TRANSLATE_QUERY_PROMPT = (query: string) =>
  `You are a medical search query translator. Translate the following search query to English if it is not already in English. Preserve medical terminology accurately. Output ONLY the translated query without any explanation, quotes, or preamble.\n\nQuery: "${query}"`;

export const OPTIMIZE_QUERY_PROMPT = (longQuery: string) =>
  `You are a PubMed search expert. Convert the following natural language query or clinical scenario into a concise, effective MeSH/Boolean search string for PubMed. Use standard PubMed tags like [MeSH Terms] or [Title/Abstract] where appropriate, or simple key term combinations with AND/OR. Output ONLY the optimized search string without any commentary.\n\nQuery: "${longQuery}"`;

export const SUMMARIZE_ARTICLE_PROMPT = (title: string, abstract: string) =>
  `You are a medical communicator. Summarize the following scientific article abstract for a non-medical layperson. Use clear, simple language, explain key medical terms if necessary, and structure the response with clear headings (e.g. Key Finding, Why It Matters).\n\nTitle: ${title}\nAbstract: ${abstract}`;

export const TRANSLATE_TITLES_PROMPT = (titles: string[]) =>
  `You are a medical translator. Translate the following article titles into Russian. Output a JSON array of strings containing ONLY the translated titles in the exact same order as the input array.\n\nTitles:\n${JSON.stringify(titles, null, 2)}`;
