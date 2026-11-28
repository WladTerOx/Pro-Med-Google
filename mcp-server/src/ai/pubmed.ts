import type { ArticleSummary, ArticleDetails } from './pubmed-types.js';
import { config } from '../config.js';

const EUTILS_BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';

const getApiKeyParam = () => config.NCBI_API_KEY ? `&api_key=${config.NCBI_API_KEY}` : '';

let nextAvailableTime = 0;
const rateLimitFetch = async (url: string) => {
  const minDelay = config.NCBI_API_KEY ? 110 : 350;
  
  const now = Date.now();
  const executeAt = Math.max(now, nextAvailableTime);
  nextAvailableTime = executeAt + minDelay;
  
  const delay = executeAt - now;
  if (delay > 0) {
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  return fetch(url);
};

export const searchPubmed = async (query: string, maxResults: number = 10): Promise<ArticleSummary[]> => {
  const searchUrl = `${EUTILS_BASE}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmode=json&retmax=${maxResults}${getApiKeyParam()}`;
  const searchRes = await rateLimitFetch(searchUrl);
  if (!searchRes.ok) {
    throw new Error(`PubMed ESearch error: ${searchRes.statusText}`);
  }

  const searchData: any = await searchRes.json();
  const idList: string[] = searchData.esearchresult?.idlist || [];
  if (idList.length === 0) {
    return [];
  }

  const summaryUrl = `${EUTILS_BASE}/esummary.fcgi?db=pubmed&id=${idList.join(',')}&retmode=json${getApiKeyParam()}`;
  const summaryRes = await rateLimitFetch(summaryUrl);
  if (!summaryRes.ok) {
    throw new Error(`PubMed ESummary error: ${summaryRes.statusText}`);
  }

  const summaryData: any = await summaryRes.json();
  const resultObj = summaryData.result || {};

  return idList.map(id => {
    const item = resultObj[id] || {};
    const authors = Array.isArray(item.authors)
      ? item.authors.map((a: any) => a.name || '')
      : [];

    return {
      pmid: id,
      title: item.title || '',
      authors,
      journal: item.source || '',
      pubDate: item.pubdate || '',
      hasAbstract: Boolean(item.hasabstract),
    };
  });
};

export const getArticleDetails = async (pmid: string): Promise<ArticleDetails> => {
  const summaries = await searchPubmed(pmid, 1);
  const baseSummary = summaries.find(s => s.pmid === pmid) || {
    pmid,
    title: '',
    authors: [],
    journal: '',
    pubDate: '',
    hasAbstract: false,
  };

  const fetchUrl = `${EUTILS_BASE}/efetch.fcgi?db=pubmed&id=${pmid}&retmode=xml${getApiKeyParam()}`;
  const fetchRes = await rateLimitFetch(fetchUrl);
  if (!fetchRes.ok) {
    throw new Error(`PubMed EFetch error: ${fetchRes.statusText}`);
  }

  const xmlText = await fetchRes.text();
  
  // Extract AbstractText using regex from XML
  const abstractMatches = Array.from(xmlText.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/gi));
  let abstract = abstractMatches.map(m => m[1].replace(/<[^>]+>/g, '').trim()).join('\n\n');

  if (!abstract) {
    abstract = 'Abstract not available.';
  }

  // Extract DOI if available
  const doiMatch = xmlText.match(/<ArticleId IdType="doi">([\s\S]*?)<\/ArticleId>/i);
  const doi = doiMatch ? doiMatch[1].trim() : undefined;

  return {
    ...baseSummary,
    abstract,
    doi,
  };
};
