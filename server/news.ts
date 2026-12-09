import { XMLParser } from "fast-xml-parser";
import {
  sortNewsByDate,
  type NewsArticle,
} from "../src/features/news/lib/news.ts";
import { NEWS_SOURCES, type NewsSource } from "./newsSources.ts";
import {
  normalizeNewsCategory,
  type NewsCategory,
} from "../src/shared/config/news.ts";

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

const requestTimeoutMs = 8_000;
const cacheDurationMs = 180_000;
const partialCacheDurationMs = 15_000;
export const NEWS_CACHE_CONTROL = "public, max-age=180, s-maxage=180";
export const NEWS_PARTIAL_CACHE_CONTROL =
  "public, max-age=15, s-maxage=15";
export const NEWS_NO_CACHE_CONTROL = "no-store";
const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: true,
});
let cachedNews: { result: NewsResult; expiresAt: number } | null = null;
let inFlightNews: Promise<NewsResult> | null = null;

class NewsSourceError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "NewsSourceError";
  }
}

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

function mapCategory(categories: string[]): NewsCategory {
  const aliases: Record<string, NewsCategory> = {
    technology: "Технологии",
    technologies: "Технологии",
    tech: "Технологии",
    технологии: "Технологии",
    science: "Наука",
    наука: "Наука",
    culture: "Культура",
    культура: "Культура",
    спорт: "Спорт",
    sports: "Спорт",
    economy: "Экономика",
    economics: "Экономика",
    экономика: "Экономика",
    health: "Здоровье",
    здоровье: "Здоровье",
    travel: "Путешествия",
    путешествия: "Путешествия",
    society: "Общество",
    общество: "Общество",
    incident: "Происшествия",
    incidents: "Происшествия",
    происшествия: "Происшествия",
  };

  for (const category of categories) {
    const canonical = normalizeNewsCategory(category);
    if (canonical) return canonical;
    const alias = aliases[category.trim().toLocaleLowerCase("ru-RU")];
    if (alias) return alias;
  }
  return "Другое";
}

function getSummary(value: unknown): string | null {
  const summary = text(value).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return summary || null;
}

export function parseNewsFeed(xml: string, source: NewsSource): NewsArticle[] {
  const document: unknown = parser.parse(xml);
  const root = asRecord(document);
  const rss = asRecord(root?.rss);
  const rdf = asRecord(root?.["rdf:RDF"]);
  if (!asRecord(rss?.channel) && !rdf) {
    throw new Error("Структура RSS не распознана.");
  }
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
      category: mapCategory(categories),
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

function isTimeoutError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

function requestFailure(error: unknown, signal: AbortSignal): NewsSourceError {
  if (signal.aborted || isTimeoutError(error)) {
    return new NewsSourceError(`Таймаут запроса: превышено ${requestTimeoutMs / 1000} секунд.`, true);
  }
  return new NewsSourceError(`Ошибка запроса: ${getErrorMessage(error)}`, false);
}

async function loadSourceAttempt(source: NewsSource): Promise<NewsArticle[]> {
  const signal = AbortSignal.timeout(requestTimeoutMs);
  let response: Response;
  try {
    response = await fetch(source.url, {
      headers: {
        "User-Agent": "PersonalCalendarNews/1.0",
        Accept:
          "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
      signal,
    });
  } catch (error) {
    throw requestFailure(error, signal);
  }

  if (!response.ok) {
    throw new NewsSourceError(`HTTP ${response.status}`, response.status >= 500);
  }

  let xml: string;
  try {
    xml = await response.text();
  } catch (error) {
    throw requestFailure(error, signal);
  }

  try {
    return parseNewsFeed(xml, source);
  } catch (error) {
    throw new NewsSourceError(
      `Ошибка разбора RSS: ${getErrorMessage(error)}`,
      false,
    );
  }
}

export async function loadSource(source: NewsSource): Promise<NewsArticle[]> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await loadSourceAttempt(source);
    } catch (error) {
      if (
        attempt === 0 &&
        error instanceof NewsSourceError &&
        error.retryable
      ) {
        continue;
      }
      throw error;
    }
  }
  throw new Error("Не удалось загрузить источник новостей после повтора.");
}

async function loadNews(): Promise<NewsResult> {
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

export async function getNews(): Promise<NewsResult> {
  if (cachedNews && cachedNews.expiresAt > Date.now()) {
    return cachedNews.result;
  }
  if (inFlightNews) return inFlightNews;

  const request = loadNews();
  inFlightNews = request;
  try {
    const result = await request;
    if (result.status === 200) {
      const duration =
        result.body.failedSources.length > 0
          ? partialCacheDurationMs
          : cacheDurationMs;
      cachedNews = { result, expiresAt: Date.now() + duration };
    }
    return result;
  } finally {
    inFlightNews = null;
  }
}

export function getNewsCacheControl(result: NewsResult): string {
  if (result.status !== 200) return NEWS_NO_CACHE_CONTROL;
  return result.body.failedSources.length > 0
    ? NEWS_PARTIAL_CACHE_CONTROL
    : NEWS_CACHE_CONTROL;
}
