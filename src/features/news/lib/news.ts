import { normalizeNewsCategory } from "../../../shared/config/news.ts";
import { parseLocalDate } from "../../calendar/lib/dates.ts";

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

export type NewsReaction = {
  value: "interested" | "not_interested" | 1 | -1;
  category: string;
  source: string;
};

export type NewsReactions = Record<string, NewsReaction>;

export type RankNewsOptions = {
  interests: string[];
  reactions: NewsReactions;
  birthDate?: string;
  now?: Date;
};

export type RankedNewsArticle = NewsArticle & {
  score: number;
  reasons: string[];
};

export function snapshotNewsOrder(
  articleIds: string[],
  hiddenArticleId?: string,
): string[] {
  return hiddenArticleId
    ? articleIds.filter((articleId) => articleId !== hiddenArticleId)
    : [...articleIds];
}

export function parseNewsPublicationDate(publishedAt: string): Date | null {
  const datePrefix = /^(\d{4}-\d{2}-\d{2})/.exec(publishedAt);
  if (datePrefix && !parseLocalDate(datePrefix[1])) return null;

  const timestamp = Date.parse(publishedAt);
  return Number.isFinite(timestamp) ? new Date(timestamp) : null;
}

function getTimestamp(publishedAt: string | null): number {
  if (!publishedAt) return 0;
  return parseNewsPublicationDate(publishedAt)?.getTime() ?? 0;
}

export function sortNewsByDate(articles: NewsArticle[]): NewsArticle[] {
  return [...articles].sort((first, second) => {
    return getTimestamp(second.publishedAt) - getTimestamp(first.publishedAt);
  });
}

function calculateAge(birthDate: string, now: Date): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const birth = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
  if (
    Number.isNaN(birth.getTime()) ||
    birth.getFullYear() !== Number(yearText) ||
    birth.getMonth() !== Number(monthText) - 1 ||
    birth.getDate() !== Number(dayText)
  ) {
    return null;
  }
  if (birth > now) return null;

  let age = now.getFullYear() - birth.getFullYear();
  if (
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
  ) {
    age -= 1;
  }
  return age;
}

export function calculateFreshness(publishedAt: string | null, now = new Date()): number {
  if (!publishedAt) return 0;
  const timestamp = parseNewsPublicationDate(publishedAt)?.getTime();
  if (timestamp === undefined || timestamp === null) return 0;

  const ageInHours = Math.max(0, (now.getTime() - timestamp) / (60 * 60 * 1000));
  return Math.max(0, 20 * (1 - ageInHours / 48));
}

function reactionValue(reaction: NewsReaction): number {
  if (reaction.value === "interested" || reaction.value === 1) return 1;
  if (reaction.value === "not_interested" || reaction.value === -1) return -1;
  return 0;
}

function formatPoints(points: number): string {
  return points >= 0 ? `+${points}` : String(points);
}

export function rankNews(
  articles: NewsArticle[],
  options: RankNewsOptions,
): RankedNewsArticle[];
export function rankNews(
  articles: NewsArticle[],
  interests: string[],
  reactions: NewsReactions,
  birthDate?: string,
  now?: Date,
): RankedNewsArticle[];
export function rankNews(
  articles: NewsArticle[],
  optionsOrInterests: RankNewsOptions | string[],
  reactionsArg: NewsReactions = {},
  birthDateArg = "",
  nowArg = new Date(),
): RankedNewsArticle[] {
  const options =
    Array.isArray(optionsOrInterests)
      ? {
          interests: optionsOrInterests,
          reactions: reactionsArg,
          birthDate: birthDateArg,
          now: nowArg,
        }
      : optionsOrInterests;
  const interests = options.interests;
  const reactions = options.reactions;
  const now = options.now ?? new Date();
  const age = calculateAge(options.birthDate ?? "", now);

  const categoryReactions = new Map<string, number>();
  const sourceReactions = new Map<string, number>();
  for (const reaction of Object.values(reactions)) {
    const value = reactionValue(reaction);
    const canonicalCategory =
      normalizeNewsCategory(reaction.category) ?? reaction.category;
    const category = canonicalCategory.toLocaleLowerCase("ru-RU");
    const source = reaction.source.trim().toLocaleLowerCase("ru-RU");
    if (category) {
      categoryReactions.set(category, (categoryReactions.get(category) ?? 0) + value);
    }
    if (source) {
      sourceReactions.set(source, (sourceReactions.get(source) ?? 0) + value);
    }
  }

  return articles
    .filter((article) => {
      const directReaction = reactions[article.id];
      if (directReaction && reactionValue(directReaction) < 0) return false;
      if (
        age !== null &&
        age < 18 &&
        (normalizeNewsCategory(article.category) ?? article.category)
          .toLocaleLowerCase("ru-RU") === "происшествия"
      ) {
        return false;
      }
      return true;
    })
    .map((article) => {
      const reasons: string[] = [];
      let score = 0;

      const canonicalCategory =
        normalizeNewsCategory(article.category) ?? article.category;
      const category = canonicalCategory.toLocaleLowerCase("ru-RU");
      if (
        interests.some((interest) => {
          const canonicalInterest =
            normalizeNewsCategory(interest) ?? interest;
          return canonicalInterest.toLocaleLowerCase("ru-RU") === category;
        })
      ) {
        score += 50;
        reasons.push(`Ваш интерес: ${canonicalCategory} +50`);
      }

      const rawCategoryScore = categoryReactions.get(category) ?? 0;
      const categoryScore = Math.max(-30, Math.min(30, rawCategoryScore * 10));
      if (categoryScore !== 0) {
        score += categoryScore;
        reasons.push(
          `Вы отмечали рубрику как ${categoryScore > 0 ? "интересную" : "не интересную"} ${formatPoints(categoryScore)}`,
        );
      }

      const source = article.source.toLocaleLowerCase("ru-RU");
      const rawSourceScore = sourceReactions.get(source) ?? 0;
      const sourceScore = Math.max(-15, Math.min(15, rawSourceScore * 5));
      if (sourceScore !== 0) {
        score += sourceScore;
        reasons.push(
          `Вы отмечали источник как ${sourceScore > 0 ? "интересный" : "не интересный"} ${formatPoints(sourceScore)}`,
        );
      }

      const freshness = calculateFreshness(article.publishedAt, now);
      const roundedFreshness = Math.round(freshness * 10) / 10;
      if (roundedFreshness !== 0) {
        score += roundedFreshness;
        reasons.push(`Свежесть ${formatPoints(roundedFreshness)}`);
      }

      if (directReactionValue(reactions, article.id) > 0) {
        reasons.push("Вы отметили статью как интересную");
      }

      return { ...article, category: canonicalCategory, score, reasons };
    })
    .sort((first, second) => second.score - first.score);
}

function directReactionValue(reactions: NewsReactions, articleId: string): number {
  const reaction = reactions[articleId];
  return reaction ? reactionValue(reaction) : 0;
}
