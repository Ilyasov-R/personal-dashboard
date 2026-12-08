import styles from "./Empty.module.css";

type EmptyProps = {
  message: string;
};

function Empty({ message }: EmptyProps) {
  return (
    <p className={styles.empty} role="status">
      {message}
    </p>
  );
}

export default Empty;
