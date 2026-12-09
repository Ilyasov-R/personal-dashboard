export type NewsSource = {
  code: string;
  name: string;
  url: string;
};

export const NEWS_CATEGORIES = [
  "Общество",
  "Технологии",
  "Наука",
  "Культура",
  "Спорт",
  "Экономика",
  "Здоровье",
  "Путешествия",
] as const;

export const NEWS_SOURCES: NewsSource[] = [
  {
    code: "kommersant",
    name: "Коммерсантъ",
    url: "https://www.kommersant.ru/RSS/news.xml",
  },
  { code: "tass", name: "ТАСС", url: "https://tass.ru/rss/v2.xml" },
  {
    code: "ria",
    name: "РИА Новости",
    url: "https://ria.ru/export/rss2/archive/index.xml",
  },
];
