export type NewsSource = {
  code: string;
  name: string;
  url: string;
};

export { NEWS_CATEGORIES } from "../src/shared/config/news.ts";

export const NEWS_SOURCES: NewsSource[] = [
  {
    code: "kommersant",
    name: "Коммерсантъ",
    url: "https://www.kommersant.ru/RSS/news.xml",
  },
  { code: "interfax", name: "Интерфакс", url: "https://www.interfax.ru/rss.asp" },
  {
    code: "ria",
    name: "РИА Новости",
    url: "https://ria.ru/export/rss2/archive/index.xml",
  },
];
