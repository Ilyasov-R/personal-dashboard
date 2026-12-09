import { XMLParser } from "fast-xml-parser";
import {
  sortNewsByDate,
  type NewsArticle,
} from "../src/features/news/lib/news.ts";
import { NEWS_SOURCES, type NewsSource } from "./newsSources.ts";

export type FailedNewsSource = {
  source: string;
  message: string;
};

export type NewsResponse = {
  articles: NewsArticle[];
  failedSources: FailedNewsSource[];
};

export type NewsResult =
  | { status: 200; body: NewsResponse }
  | { status: 502; body: NewsResponse & { message: string } };

const requestTimeoutMs = 30_000;
const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: true,
});

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }
  const record = asRecord(value);
  if (!record) return "";
  return text(record["#text"] ?? record["#cdata"]);
}

function getItems(xmlDocument: unknown): unknown[] {
  const root = asRecord(xmlDocument);
  if (!root) return [];
  const rss = asRecord(root.rss);
  const channel = asRecord(rss?.channel);
  const rdf = asRecord(root["rdf:RDF"]);
  const rawItems = channel?.item ?? rdf?.item;
  if (rawItems === undefined) return [];
  return Array.isArray(rawItems) ? rawItems : [rawItems];
}

function getCategories(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  return values.map(text).filter(Boolean);
}

function getSummary(value: unknown): string | null {
  const summary = text(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return summary || null;
}

export function parseNewsFeed(xml: string, source: NewsSource): NewsArticle[] {
  const document: unknown = parser.parse(xml);
  const articles = new Map<string, NewsArticle>();

  for (const rawItem of getItems(document)) {
    const item = asRecord(rawItem);
    if (!item) continue;

    const url = text(item.link);
    const guid = text(item.guid);
    const title = text(item.title);
    const identity = guid || url;
    if (!identity || !url || !title) continue;

    const rawDate = text(item.pubDate);
    const parsedDate = rawDate ? new Date(rawDate) : null;
    const publishedAt =
      parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : null;
    const categories = getCategories(item.category);

    const article: NewsArticle = {
      id: `${source.code}:${identity}`,
      title,
      url,
      source: source.name,
      sourceCode: source.code,
      category: categories[0] ?? "Новости",
      publishedAt,
      summary: getSummary(item.description ?? item["content:encoded"]),
    };
    articles.set(article.id, article);
  }

  return [...articles.values()];
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Неизвестная ошибка";
}

async function loadSource(source: NewsSource): Promise<NewsArticle[]> {
  const response = await fetch(source.url, {
    headers: {
      "User-Agent": "PersonalCalendarNews/1.0",
      Accept:
        "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    signal: AbortSignal.timeout(requestTimeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Источник ответил HTTP ${response.status}`);
  }

  return parseNewsFeed(await response.text(), source);
}

export async function getNews(): Promise<NewsResult> {
  const settled = await Promise.allSettled(
    NEWS_SOURCES.map(async (source) => ({
      source,
      articles: await loadSource(source),
    })),
  );
  const articles: NewsArticle[] = [];
  const failedSources: FailedNewsSource[] = [];

  for (const [sourceIndex, result] of settled.entries()) {
    if (result.status === "fulfilled") {
      articles.push(...result.value.articles);
    } else {
      failedSources.push({
        source: NEWS_SOURCES[sourceIndex].name,
        message: getErrorMessage(result.reason),
      });
    }
  }

  const uniqueArticles = new Map(
    articles.map((article) => [article.id, article] as const),
  );
  const sortedArticles = sortNewsByDate([...uniqueArticles.values()]);
  const body = { articles: sortedArticles, failedSources };

  return failedSources.length === NEWS_SOURCES.length
    ? {
        status: 502,
        body: { ...body, message: "Все источники новостей сейчас недоступны." },
      }
    : { status: 200, body };
}
