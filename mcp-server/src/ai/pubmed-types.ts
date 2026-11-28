export interface ArticleSummary {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  hasAbstract: boolean;
}

export interface ArticleDetails extends ArticleSummary {
  abstract: string;
  doi?: string;
}
