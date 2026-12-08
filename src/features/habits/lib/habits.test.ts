import { describe, expect, it } from "vitest";
import { calculateHabitStreak, isHabitVisible, type Habit } from "./habits";

const habit: Habit = {
  id: "water",
  title: "Выпить воду",
  createdAt: "2026-12-01",
  archived: false,
};

describe("habit streaks", () => {
  it("counts consecutive days including today", () => {
    const done = {
      "2026-12-08": ["water"],
      "2026-12-07": ["water"],
      "2026-12-06": ["water"],
    };
    expect(calculateHabitStreak("water", done, "2026-12-08")).toBe(3);
  });

  it("counts yesterday through consecutive days when today is unmarked", () => {
    const done = {
      "2026-12-07": ["water"],
      "2026-12-06": ["water"],
      "2026-12-05": ["water"],
    };
    expect(calculateHabitStreak("water", done, "2026-12-08")).toBe(3);
  });

  it("returns zero when today and yesterday are unmarked", () => {
    expect(calculateHabitStreak("water", { "2026-12-06": ["water"] }, "2026-12-08")).toBe(0);
  });

  it("respects creation date and archive state", () => {
    expect(isHabitVisible(habit, "2026-12-01")).toBe(true);
    expect(isHabitVisible(habit, "2026-11-30")).toBe(false);
    expect(isHabitVisible({ ...habit, archived: true }, "2026-12-08")).toBe(false);
  });
});
