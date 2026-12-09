import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getNews,
  getNewsCacheControl,
  loadSource,
  parseNewsFeed,
} from "./news";
import { NEWS_SOURCES } from "./newsSources";
import { NEWS_CATEGORIES } from "../src/shared/config/news";

const validFeed = `<rss><channel>
  <item><title>Тестовая новость</title><link>https://example.com/news</link></item>
</channel></rss>`;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("parseNewsFeed", () => {
  it("uses the source code with guid and falls back to the article link", () => {
    const xml = `<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title>Новость с guid</title>
          <link>https://example.com/one</link>
          <guid>story-1</guid>
          <pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate>
          <category>Наука</category>
        </item>
        <item>
          <title>Новость без guid</title>
          <link>https://example.com/two</link>
        </item>
      </channel></rss>`;

    expect(parseNewsFeed(xml, NEWS_SOURCES[0])).toMatchObject([
      {
        id: "kommersant:story-1",
        title: "Новость с guid",
        category: "Наука",
      },
      {
        id: "kommersant:https://example.com/two",
        title: "Новость без guid",
        category: "Другое",
        publishedAt: null,
      },
    ]);
  });

  it("sets an impossible publication date to null", () => {
    const xml = `<rss><channel>
      <item>
        <title>Новость с невозможной датой</title>
        <link>https://example.com/invalid-date</link>
        <pubDate>2026-02-30</pubDate>
      </item>
    </channel></rss>`;

    expect(parseNewsFeed(xml, NEWS_SOURCES[0])[0].publishedAt).toBeNull();
  });

  it("maps unrecognized rubrics to the shared 'Другое' category", () => {
    const xml = `<rss><channel>
      <item>
        <title>Новость</title>
        <link>https://example.com/story</link>
        <category>Политика</category>
      </item>
    </channel></rss>`;

    expect(parseNewsFeed(xml, NEWS_SOURCES[1])[0].category).toBe("Другое");
  });

  it("normalizes feed rubrics to the shared category list", () => {
    const xml = `<rss><channel>
      <item>
        <title>Технологическая новость</title>
        <link>https://example.com/technology</link>
        <category>technology</category>
      </item>
      <item>
        <title>Новость с неизвестной рубрикой</title>
        <link>https://example.com/other</link>
        <category>Политика</category>
      </item>
    </channel></rss>`;

    const categories = parseNewsFeed(xml, NEWS_SOURCES[1]).map(
      (article) => article.category,
    );
    const sharedCategories = new Set<string>(NEWS_CATEGORIES);
    expect(categories).toEqual(["Технологии", "Другое"]);
    expect(categories.every((category) => sharedCategories.has(category))).toBe(true);
  });

  it("discards duplicate ids and incomplete entries", () => {
    const xml = `<rss><channel>
      <item><title>Первая</title><link>https://example.com/story</link></item>
      <item><title>Повтор</title><link>https://example.com/story</link></item>
      <item><title>Без ссылки</title></item>
    </channel></rss>`;

    expect(parseNewsFeed(xml, NEWS_SOURCES[0])).toHaveLength(1);
    expect(parseNewsFeed(xml, NEWS_SOURCES[0])[0].title).toBe("Повтор");
  });

  it("reports an unrecognized feed structure", () => {
    expect(() => parseNewsFeed("<html>not an RSS feed</html>", NEWS_SOURCES[0])).toThrow(
      "Структура RSS не распознана.",
    );
  });
});

describe("loadSource", () => {
  it("retries a timeout once", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
      .mockResolvedValueOnce(new Response(validFeed, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadSource(NEWS_SOURCES[0])).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries a server error once but does not retry client errors", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response(validFeed, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadSource(NEWS_SOURCES[0])).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    fetchMock.mockReset().mockResolvedValue(new Response("", { status: 403 }));
    await expect(loadSource(NEWS_SOURCES[0])).rejects.toThrow("HTTP 403");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry feed parsing errors", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response("<html>not RSS</html>", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadSource(NEWS_SOURCES[0])).rejects.toThrow("Ошибка разбора RSS");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("getNews", () => {
  it("caches a successful result in memory", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(validFeed, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const firstResult = await getNews();
    const secondResult = await getNews();

    expect(firstResult.status).toBe(200);
    expect(secondResult).toBe(firstResult);
    expect(fetchMock).toHaveBeenCalledTimes(NEWS_SOURCES.length);
  });

  it("caches partial results for at most 15 seconds", async () => {
    const currentTime = Date.now() + 200_000;
    const now = vi.spyOn(Date, "now").mockReturnValue(currentTime);
    const failedSourceUrl = NEWS_SOURCES[1].url;
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input) === failedSourceUrl) {
        throw new Error("Источник недоступен");
      }
      return new Response(validFeed, { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const firstResult = await getNews();

    expect(firstResult.status).toBe(200);
    expect(firstResult.body.failedSources).toHaveLength(1);
    expect(getNewsCacheControl(firstResult)).toBe(
      "public, max-age=15, s-maxage=15",
    );
    expect(await getNews()).toBe(firstResult);
    expect(fetchMock).toHaveBeenCalledTimes(NEWS_SOURCES.length);

    now.mockReturnValue(currentTime + 15_000);
    const refreshedResult = await getNews();

    expect(refreshedResult).not.toBe(firstResult);
    expect(fetchMock).toHaveBeenCalledTimes(NEWS_SOURCES.length * 2);
  });
});
