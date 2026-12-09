import styles from "./ErrorState.module.css";

type ErrorStateProps = {
  message: string;
  details?: string;
  onRetry?: () => void;
};

function ErrorState({ message, details, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.error} role="alert" title={details}>
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <button className={styles.retry} onClick={onRetry} type="button">
          Повторить
        </button>
      )}
    </div>
  );
}

export default ErrorState;
