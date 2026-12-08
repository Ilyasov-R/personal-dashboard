import styles from "./Skeleton.module.css";

type SkeletonProps = {
  lines?: number;
};

function Skeleton({ lines = 3 }: SkeletonProps) {
  return (
    <div className={styles.skeleton} role="status" aria-label="Загрузка">
      {Array.from({ length: lines }, (_, index) => (
        <span className={styles.line} key={index} />
      ))}
    </div>
  );
}

export default Skeleton;
