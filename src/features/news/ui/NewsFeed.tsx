import { useEffect, useRef, useState } from "react";
import Empty from "../../../shared/ui/Empty/Empty";
import ErrorState from "../../../shared/ui/ErrorState/ErrorState";
import Skeleton from "../../../shared/ui/Skeleton/Skeleton";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { useGetNewsQuery } from "../model/newsApi";
import { resetReactions, toggleReaction } from "../model/newsSlice";
import {
  rankNews,
  snapshotNewsOrder,
  sortNewsByDate,
  type NewsArticle,
  type NewsReaction,
} from "../lib/news";
import styles from "./NewsFeed.module.css";

function getErrorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return "Не удалось загрузить новости. Проверьте соединение и повторите попытку.";
  }
  const data = error.data;
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }
  return "Не удалось загрузить новости. Проверьте соединение и повторите попытку.";
}

function getFailedSourceDetails(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return undefined;
  }
  const data = error.data;
  if (
    typeof data !== "object" ||
    data === null ||
    !("failedSources" in data) ||
    !Array.isArray(data.failedSources)
  ) {
    return undefined;
  }

  const details = data.failedSources.flatMap((source) => {
    if (
      typeof source !== "object" ||
      source === null ||
      !("source" in source) ||
      typeof source.source !== "string" ||
      !("message" in source) ||
      typeof source.message !== "string"
    ) {
      return [];
    }
    return [`${source.source}: ${source.message}`];
  });
  return details.length > 0 ? details.join("\n") : undefined;
}

function NewsFeed() {
  const { data, error, isError, isFetching, isLoading, refetch } = useGetNewsQuery();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.profile);
  const reactions = useAppSelector((state) => state.newsReactions.reactions);
  const [positionSnapshot, setPositionSnapshot] = useState<string[] | null>(null);
  const previousInterests = useRef(profile.interests.join("|"));
  const lastRenderedIds = useRef<string[]>([]);
  const previousArticleIds = useRef("");

  const sourceArticles = data ? sortNewsByDate(data.articles) : [];
  const rankedArticles = rankNews(sourceArticles, {
    interests: profile.interests,
    reactions,
    birthDate: profile.birthDate,
  });
  const visibleIds = rankedArticles.map((article) => article.id);

  useEffect(() => {
    const interestsKey = profile.interests.join("|");
    if (previousInterests.current !== interestsKey) {
      setPositionSnapshot(lastRenderedIds.current);
      previousInterests.current = interestsKey;
    }
  }, [profile.interests]);

  useEffect(() => {
    lastRenderedIds.current = visibleIds;
  }, [visibleIds]);

  useEffect(() => {
    if (!data) return;
    const articleIds = data.articles.map((article) => article.id).sort().join("|");
    if (previousArticleIds.current && previousArticleIds.current !== articleIds) {
      setPositionSnapshot(null);
    }
    previousArticleIds.current = articleIds;
  }, [data]);

  if (isLoading) return <Skeleton lines={8} />;

  if (isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        details={getFailedSourceDetails(error)}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data) {
    return (
      <ErrorState
        message="Новости не получены. Попробуйте загрузить их ещё раз."
        onRetry={() => void refetch()}
      />
    );
  }

  function setArticleReaction(article: NewsArticle, value: NewsReaction["value"]) {
    const hidesArticle = value === "not_interested" || value === -1;
    setPositionSnapshot(
      snapshotNewsOrder(lastRenderedIds.current, hidesArticle ? article.id : undefined),
    );
    dispatch(
      toggleReaction({
        articleId: article.id,
        reaction: {
          value,
          category: article.category,
          source: article.source,
        },
      }),
    );
  }

  function getReactionValue(articleId: string): NewsReaction["value"] | null {
    const value = reactions[articleId]?.value;
    if (value === 1 || value === "interested") return "interested";
    if (value === -1 || value === "not_interested") return "not_interested";
    return null;
  }

  function getPosition(articleId: string, index: number): "up" | "down" | null {
    if (!positionSnapshot) return null;
    const previousIndex = positionSnapshot.indexOf(articleId);
    if (previousIndex === -1) return null;
    if (previousIndex === index) return null;
    return previousIndex > index ? "up" : "down";
  }

  return (
    <div className={styles.feed}>
      {isFetching && <p className={styles.refreshing}>Обновляем новости…</p>}
      {data.failedSources.length > 0 && (
        <p
          className={styles.sourceWarning}
          role="status"
          title={data.failedSources
            .map((source) => `${source.source}: ${source.message}`)
            .join("\n")}
        >
          Не удалось загрузить:{" "}
          {data.failedSources.map((source) => source.source).join(", ")}. Остальные новости
          доступны.
        </p>
      )}

      {rankedArticles.length === 0 ? (
        <Empty message="В доступных лентах пока нет новостей." />
      ) : (
        <ul className={styles.articles}>
          {rankedArticles.map((article, index) => {
            const reaction = getReactionValue(article.id);
            const position = getPosition(article.id, index);
            return (
            <li className={styles.article} key={article.id}>
              <p className={styles.metadata}>
                <span>{article.source}</span>
                <span>{article.category}</span>
                {article.publishedAt && (
                  <time dateTime={article.publishedAt}>
                    {new Intl.DateTimeFormat("ru-RU", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(article.publishedAt))}
                  </time>
                )}
              </p>
              <h3 className={styles.title}>
                <a href={article.url} target="_blank" rel="noreferrer">
                  {article.title}
                </a>
              </h3>
              {article.summary && <p className={styles.summary}>{article.summary}</p>}
              {position && (
                <p className={styles.position} aria-label={position === "up" ? "Новость поднялась" : "Новость опустилась"}>
                  {position === "up" ? "↑" : "↓"}
                  <span>
                    {position === "up"
                      ? `Позиция улучшилась на ${positionSnapshot!.indexOf(article.id) - index}`
                      : `Позиция снизилась на ${index - positionSnapshot!.indexOf(article.id)}`}
                  </span>
                </p>
              )}
              <div className={styles.reasons}>
                <strong>Почему эта новость</strong>
                {article.reasons.length > 0 ? (
                  <ul>
                    {article.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                  </ul>
                ) : (
                  <p>Общий балл новостей без персональных факторов: 0.</p>
                )}
                <p className={styles.score}>Баллы: {article.score}</p>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={reaction === "interested" ? styles.active : undefined}
                  aria-pressed={reaction === "interested"}
                  onClick={() =>
                    setArticleReaction(
                      article,
                      "interested",
                    )
                  }
                >
                  Интересно
                </button>
                <button
                  type="button"
                  className={reaction === "not_interested" ? styles.active : undefined}
                  aria-pressed={reaction === "not_interested"}
                  onClick={() =>
                    setArticleReaction(
                      article,
                      "not_interested",
                    )
                  }
                >
                  Не интересно
                </button>
              </div>
            </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        className={styles.reset}
        onClick={() => {
          setPositionSnapshot(null);
          dispatch(resetReactions());
        }}
      >
        Сбросить адаптацию
      </button>

      <details className={styles.clarifications}>
        <summary>Уточнения</summary>
        <ul>
          <li>Новости объединяются из RSS-лент и ранжируются по интересам и реакциям.</li>
          <li>Если отдельная лента недоступна, остальные новости остаются в списке.</li>
          <li>Стрелки показывают изменение позиции после последней реакции или смены интересов.</li>
          {profile.birthDate && <li>Статьи о происшествиях скрыты для пользователей младше 18 лет.</li>}
        </ul>
      </details>
    </div>
  );
}

export default NewsFeed;
