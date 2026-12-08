import { useId, type ReactNode } from "react";
import styles from "./Tile.module.css";

type TileProps = {
  title: string;
  children: ReactNode;
};

function Tile({ title, children }: TileProps) {
  const titleId = useId();

  return (
    <section className={styles.tile} aria-labelledby={titleId}>
      <h2 className={styles.title} id={titleId}>
        {title}
      </h2>
      <div className={styles.content}>{children}</div>
    </section>
  );
}

export default Tile;
