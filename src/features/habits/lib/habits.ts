import { addDays, compareLocalDates, parseLocalDate } from "../../calendar/lib/dates";

export type Habit = {
  id: string;
  title: string;
  createdAt: string;
  archived: boolean;
};

export type HabitsState = {
  items: Habit[];
  doneByDate: Record<string, string[]>;
};

export function calculateHabitStreak(
  habitId: string,
  doneByDate: Record<string, string[]>,
  today: string,
): number {
  if (!parseLocalDate(today)) return 0;

  const yesterday = addDays(today, -1);
  if (!yesterday) return 0;
  const todayDone = doneByDate[today]?.includes(habitId) ?? false;
  const yesterdayDone = doneByDate[yesterday]?.includes(habitId) ?? false;

  if (!todayDone && !yesterdayDone) return 0;

  let cursor = todayDone ? today : yesterday;
  let streak = 0;
  while (cursor) {
    if (!(doneByDate[cursor]?.includes(habitId) ?? false)) break;
    streak += 1;
    const previous = addDays(cursor, -1);
    if (!previous) break;
    cursor = previous;
  }
  return streak;
}

export function isHabitVisible(
  habit: Habit,
  date: string,
  doneByDate?: Record<string, string[]>,
  today?: string,
): boolean {
  if (habit.archived) {
    return Boolean(
      today &&
      compareLocalDates(date, today) < 0 &&
      doneByDate?.[date]?.includes(habit.id),
    );
  }
  return compareLocalDates(habit.createdAt, date) <= 0;
}

export function isHabitsState(value: unknown): value is HabitsState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as Record<string, unknown>;
  if (!Array.isArray(state.items) || typeof state.doneByDate !== "object" || state.doneByDate === null) {
    return false;
  }

  const itemsValid = state.items.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const habit = item as Record<string, unknown>;
    return (
      typeof habit.id === "string" &&
      typeof habit.title === "string" &&
      typeof habit.createdAt === "string" &&
      parseLocalDate(habit.createdAt) !== null &&
      typeof habit.archived === "boolean"
    );
  });

  const doneValid = Object.entries(state.doneByDate).every(
    ([date, ids]) =>
      parseLocalDate(date) !== null &&
      Array.isArray(ids) &&
      ids.every((id) => typeof id === "string"),
  );

  return itemsValid && doneValid;
}
