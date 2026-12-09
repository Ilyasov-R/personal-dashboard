import { describe, expect, it } from "vitest";
import {
  calculateFreshness,
  parseNewsPublicationDate,
  rankNews,
  snapshotNewsOrder,
  sortNewsByDate,
  type NewsArticle,
  type NewsReactions,
} from "./news";
import {
  INTEREST_CATEGORIES,
  NEWS_CATEGORIES,
  normalizeNewsCategory,
} from "../../../shared/config/news";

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

  describe("snapshotNewsOrder", () => {
    it("removes the article hidden by a not-interested reaction", () => {
      const previousOrder = ["hidden", "first", "second"];

      expect(snapshotNewsOrder(previousOrder, "hidden")).toEqual(["first", "second"]);
      expect(snapshotNewsOrder(previousOrder)).toEqual(previousOrder);
    });
  });

  describe("rankNews", () => {
    const now = new Date(2026, 11, 9, 12);

    it("adds interest, reaction, and freshness points and includes reasons", () => {
      const article: NewsArticle = {
        id: "tech:1",
        title: "Технологии",
        url: "https://example.com/1",
        source: "Источник",
        sourceCode: "tech",
        category: "Технологии",
        publishedAt: "2026-12-09T12:00:00.000Z",
        summary: null,
      };

      const reactions: NewsReactions = {
        "tech:1": {
          value: "interested",
          category: "Технологии",
          source: "Источник",
        },
      };
      const ranked = rankNews([article], {
        interests: ["Технологии"],
        reactions,
        now,
      });

      expect(ranked).toHaveLength(1);
      expect(ranked[0].score).toBe(85);
      expect(ranked[0].reasons).toContain("Ваш интерес: Технологии +50");
      expect(ranked[0].reasons).toContain("Вы отмечали рубрику как интересную +10");
      expect(ranked[0].reasons).toContain("Вы отмечали источник как интересный +5");
    });

    it("hides not-interested articles and caps category and source reactions", () => {
      const articles: NewsArticle[] = [
        {
          id: "a",
          title: "A",
          url: "https://example.com/a",
          source: "Источник",
          sourceCode: "source",
          category: "Спорт",
          publishedAt: null,
          summary: null,
        },
        {
          id: "b",
          title: "B",
          url: "https://example.com/b",
          source: "Источник",
          sourceCode: "source",
          category: "Спорт",
          publishedAt: null,
          summary: null,
        },
      ];
      const reactions: NewsReactions = {};
      for (let index = 0; index < 5; index += 1) {
        reactions[`a${index}`] = {
          value: "not_interested",
          category: "Спорт",
          source: "Источник",
        };
      }
      reactions.a = {
        value: "not_interested",
        category: "Спорт",
        source: "Источник",
      };

      const ranked = rankNews(articles, {
        interests: [],
        reactions,
        now,
      });
      expect(ranked.map(({ id }) => id)).toEqual(["b"]);
    });

    it("hides incidents for users younger than 18", () => {
      const incident: NewsArticle = {
        id: "incident",
        title: "Происшествие",
        url: "https://example.com/incident",
        source: "Источник",
        sourceCode: "source",
        category: "Происшествия",
        publishedAt: null,
        summary: null,
      };
      expect(
        rankNews([incident], {
          interests: [],
          reactions: {},
          birthDate: "2015-12-09",
          now,
        }),
      ).toEqual([]);
    });

    it("uses freshness rules for missing, invalid, old, and future dates", () => {
      expect(calculateFreshness(null, now)).toBe(0);
      expect(calculateFreshness("не дата", now)).toBe(0);
      expect(calculateFreshness("2026-02-30", now)).toBe(0);
      expect(calculateFreshness("2026-02-30", new Date(0))).toBe(0);
      expect(parseNewsPublicationDate("2026-02-30")).toBeNull();
      expect(calculateFreshness(new Date(now.getTime() + 60 * 60 * 1000).toISOString(), now)).toBe(20);
      expect(calculateFreshness(new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), now)).toBe(10);
      expect(calculateFreshness(new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(), now)).toBe(0);
    });
  });

  describe("news category configuration", () => {
    it("uses one shared set of interest and news categories", () => {
      expect(INTEREST_CATEGORIES).toContain("Технологии");
      expect(NEWS_CATEGORIES).toContain("Происшествия");
      expect(normalizeNewsCategory("технологии")).toBe("Технологии");
    });
  });
});
