import { useId, type ReactNode } from "react";
import styles from "./Tile.module.css";

type TileProps = {
  title: string;
  children: ReactNode;
  variant?: "news";
};

function Tile({ title, children, variant }: TileProps) {
  const titleId = useId();
  const tileClassName = [styles.tile, variant === "news" && styles.newsTile]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={tileClassName} aria-labelledby={titleId}>
      <h2 className={styles.title} id={titleId}>
        {title}
      </h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

export default Tile;
