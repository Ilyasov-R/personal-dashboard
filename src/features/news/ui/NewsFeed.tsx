import Empty from "../../../shared/ui/Empty/Empty";
import ErrorState from "../../../shared/ui/ErrorState/ErrorState";
import Skeleton from "../../../shared/ui/Skeleton/Skeleton";
import { useGetNewsQuery } from "../model/newsApi";
import { sortNewsByDate } from "../lib/news";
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

function NewsFeed() {
  const { data, error, isError, isFetching, isLoading, refetch } = useGetNewsQuery();

  if (isLoading) return <Skeleton lines={8} />;
  if (isError) {
    return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />;
  }
  if (!data) {
    return (
      <ErrorState
        message="Новости не получены. Попробуйте загрузить их ещё раз."
        onRetry={() => void refetch()}
      />
    );
  }

  const articles = sortNewsByDate(data.articles);

  return (
    <div className={styles.feed}>
      {isFetching && <p className={styles.refreshing}>Обновляем новости…</p>}
      {data.failedSources.length > 0 && (
        <p className={styles.sourceWarning} role="status">
          Не удалось загрузить:{" "}
          {data.failedSources.map((source) => source.source).join(", ")}. Остальные новости
          доступны.
        </p>
      )}

      {articles.length === 0 ? (
        <Empty message="В доступных лентах пока нет новостей." />
      ) : (
        <ul className={styles.articles}>
          {articles.map((article) => (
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
            </li>
          ))}
        </ul>
      )}

      <details className={styles.clarifications}>
        <summary>Уточнения</summary>
        <ul>
          <li>Новости объединяются из RSS-лент и сортируются по дате публикации: новые выше.</li>
          <li>Если отдельная лента недоступна, остальные новости остаются в списке.</li>
          <li>Подборка пока не ранжируется по интересам; адаптация появится на следующем этапе.</li>
        </ul>
      </details>
    </div>
  );
}

export default NewsFeed;
