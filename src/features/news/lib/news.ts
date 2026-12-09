export type NewsArticle = {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceCode: string;
  category: string;
  publishedAt: string | null;
  summary: string | null;
};

export type NewsResponse = {
  articles: NewsArticle[];
  failedSources: {
    source: string;
    message: string;
  }[];
};

function getTimestamp(publishedAt: string | null): number {
  if (!publishedAt) return 0;
  const timestamp = Date.parse(publishedAt);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortNewsByDate(articles: NewsArticle[]): NewsArticle[] {
  return [...articles].sort((first, second) => {
    return getTimestamp(second.publishedAt) - getTimestamp(first.publishedAt);
  });
}
