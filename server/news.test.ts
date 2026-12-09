import { describe, expect, it } from "vitest";
import { parseNewsFeed } from "./news";
import { NEWS_SOURCES } from "./newsSources";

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
        category: "Новости",
        publishedAt: null,
      },
    ]);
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
});
