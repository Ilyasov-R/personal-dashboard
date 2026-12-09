import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPersistedState } from "./persistence";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("loadPersistedState", () => {
  it("uses today's date instead of the persisted calendar date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 12));
    const storedState = {
      profile: { name: "Имя", birthDate: "1990-01-01", interests: ["Наука"] },
      calendar: { selectedDate: "2026-12-01" },
      habits: {
        items: [
          {
            id: "water",
            title: "Выпить воду",
            createdAt: "2026-12-01",
            archived: false,
          },
        ],
        doneByDate: { "2026-12-01": ["water"] },
      },
      fortune: { tarotByDate: {}, diceByDate: {} },
      newsReactions: { reactions: {} },
    };
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify({ version: 4, state: storedState }),
    });

    const loaded = loadPersistedState();

    expect(loaded.calendar.selectedDate).toBe("2026-12-09");
    expect(loaded.profile).toEqual(storedState.profile);
    expect(loaded.habits).toEqual(storedState.habits);
  });
});
