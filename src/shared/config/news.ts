export const INTEREST_CATEGORIES = [
  "Общество",
  "Технологии",
  "Наука",
  "Культура",
  "Спорт",
  "Экономика",
  "Здоровье",
  "Путешествия",
] as const;

export const NEWS_CATEGORIES = [
  ...INTEREST_CATEGORIES,
  "Происшествия",
  "Другое",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export function normalizeNewsCategory(value: string): NewsCategory | null {
  const normalized = value.trim().toLocaleLowerCase("ru-RU");
  return (
    NEWS_CATEGORIES.find(
      (category) =>
        category.toLocaleLowerCase("ru-RU") === normalized,
    ) ?? null
  );
}
