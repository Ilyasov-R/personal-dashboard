import { describe, expect, it } from "vitest";
import { sortNewsByDate, type NewsArticle } from "./news";

const articles: NewsArticle[] = [
  {
    id: "older",
    title: "Старая",
    url: "https://example.com/older",
    source: "Источник",
    sourceCode: "source",
    category: "Новости",
    publishedAt: "2026-12-08T10:00:00.000Z",
    summary: null,
  },
  {
    id: "newer",
    title: "Новая",
    url: "https://example.com/newer",
    source: "Источник",
    sourceCode: "source",
    category: "Новости",
    publishedAt: "2026-12-09T10:00:00.000Z",
    summary: null,
  },
  {
    id: "undated",
    title: "Без даты",
    url: "https://example.com/undated",
    source: "Источник",
    sourceCode: "source",
    category: "Новости",
    publishedAt: null,
    summary: null,
  },
  {
    id: "invalid-date",
    title: "С некорректной датой",
    url: "https://example.com/invalid-date",
    source: "Источник",
    sourceCode: "source",
    category: "Новости",
    publishedAt: "не дата",
    summary: null,
  },
];

describe("sortNewsByDate", () => {
  it("sorts newest first, puts missing dates last, and preserves input", () => {
    expect(sortNewsByDate(articles).map(({ id }) => id)).toEqual([
      "newer",
      "older",
      "undated",
      "invalid-date",
    ]);
    expect(articles.map(({ id }) => id)).toEqual([
      "older",
      "newer",
      "undated",
      "invalid-date",
    ]);
  });
});
