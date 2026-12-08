import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Empty from "../Empty/Empty";
import ErrorState from "../ErrorState/ErrorState";
import Tile from "./Tile";

describe("shared UI states", () => {
  it("renders a labelled tile and its content", () => {
    const markup = renderToStaticMarkup(
      <Tile title="Новости">
        <Empty message="Пока нет новостей." />
      </Tile>,
    );

    expect(markup).toContain("<section");
    expect(markup).toContain("aria-labelledby=");
    expect(markup).toContain("<h2");
    expect(markup).toContain("Новости");
    expect(markup).toContain("Пока нет новостей.");
  });

  it("shows a retry action when an error can be retried", () => {
    const markup = renderToStaticMarkup(
      <ErrorState message="Не удалось загрузить данные." onRetry={() => {}} />,
    );

    expect(markup).toContain('role="alert"');
    expect(markup).toContain("Не удалось загрузить данные.");
    expect(markup).toContain("Повторить");
  });
});
