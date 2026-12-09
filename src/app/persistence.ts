import { isProfile } from "../features/profile/lib/profile";
import { initialProfile } from "../features/profile/model/profileSlice";
import { initialCalendar, type CalendarState } from "../features/calendar/model/calendarSlice";
import { initialHabits } from "../features/habits/model/habitsSlice";
import { isHabitsState, type HabitsState } from "../features/habits/lib/habits";
import { formatLocalDate, parseLocalDate } from "../features/calendar/lib/dates";
import { initialFortune, type FortuneState } from "../features/fortune/model/fortuneSlice";
import { isFortuneState } from "../features/fortune/lib/fortune";
import {
  initialNewsReactions,
  type NewsReactionsState,
} from "../features/news/model/newsSlice";
import type { NewsReactions } from "../features/news/lib/news";

const STORAGE_KEY = "personal-calendar-news";
const SCHEMA_VERSION = 4;

export type PersistedState = {
  profile: typeof initialProfile;
  calendar: CalendarState;
  habits: HabitsState;
  fortune: FortuneState;
  newsReactions: NewsReactionsState;
};

function isNewsReactions(value: unknown): value is NewsReactions {
  if (typeof value !== "object" || value === null) return false;
  return Object.entries(value).every(([key, reaction]) => {
    if (!key || typeof reaction !== "object" || reaction === null) return false;
    const record = reaction as Record<string, unknown>;
    return (
      (record.value === "interested" ||
        record.value === "not_interested" ||
        record.value === 1 ||
        record.value === -1) &&
      typeof record.category === "string" &&
      typeof record.source === "string"
    );
  });
}

export function loadPersistedState(): PersistedState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return {
        profile: initialProfile,
        calendar: initialCalendar,
        habits: initialHabits,
        fortune: initialFortune,
        newsReactions: initialNewsReactions,
      };
    }

    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "version" in parsed &&
      (parsed.version === SCHEMA_VERSION || parsed.version === SCHEMA_VERSION - 1) &&
      "state" in parsed &&
      typeof parsed.state === "object" &&
      parsed.state !== null &&
      "profile" in parsed.state &&
      isProfile(parsed.state.profile) &&
      "calendar" in parsed.state &&
      typeof parsed.state.calendar === "object" &&
      parsed.state.calendar !== null &&
      "selectedDate" in parsed.state.calendar &&
      typeof parsed.state.calendar.selectedDate === "string" &&
      parseLocalDate(parsed.state.calendar.selectedDate) !== null &&
      "habits" in parsed.state &&
      isHabitsState(parsed.state.habits) &&
      (
        parsed.version === SCHEMA_VERSION
          ? "fortune" in parsed.state && isFortuneState(parsed.state.fortune)
          : true
      ) &&
      (
        parsed.version === SCHEMA_VERSION
          ? "newsReactions" in parsed.state &&
            typeof parsed.state.newsReactions === "object" &&
            parsed.state.newsReactions !== null &&
            "reactions" in parsed.state.newsReactions &&
            isNewsReactions(parsed.state.newsReactions.reactions)
          : true
      )
    ) {
      return {
        profile: parsed.state.profile,
        calendar: { selectedDate: formatLocalDate(new Date()) },
        habits: parsed.state.habits,
        fortune:
          parsed.version === SCHEMA_VERSION &&
          "fortune" in parsed.state &&
          isFortuneState(parsed.state.fortune)
            ? parsed.state.fortune
            : initialFortune,
        newsReactions:
          parsed.version === SCHEMA_VERSION &&
          "newsReactions" in parsed.state &&
          typeof parsed.state.newsReactions === "object" &&
          parsed.state.newsReactions !== null &&
          "reactions" in parsed.state.newsReactions &&
          isNewsReactions(parsed.state.newsReactions.reactions)
            ? { reactions: parsed.state.newsReactions.reactions }
            : initialNewsReactions,
      };
    }
  } catch (error) {
    console.error("Не удалось прочитать сохранённое состояние приложения.", error);
  }

  return {
    profile: initialProfile,
    calendar: initialCalendar,
    habits: initialHabits,
    fortune: initialFortune,
    newsReactions: initialNewsReactions,
  };
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, state }),
    );
  } catch (error) {
    console.error("Не удалось сохранить состояние приложения.", error);
  }
}
