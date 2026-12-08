import { isProfile } from "../features/profile/lib/profile";
import { initialProfile } from "../features/profile/model/profileSlice";
import { initialCalendar, type CalendarState } from "../features/calendar/model/calendarSlice";
import { initialHabits } from "../features/habits/model/habitsSlice";
import { isHabitsState, type HabitsState } from "../features/habits/lib/habits";
import { parseLocalDate } from "../features/calendar/lib/dates";

const STORAGE_KEY = "personal-calendar-news";
const SCHEMA_VERSION = 2;

export type PersistedState = {
  profile: typeof initialProfile;
  calendar: CalendarState;
  habits: HabitsState;
};

export function loadPersistedState(): PersistedState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { profile: initialProfile, calendar: initialCalendar, habits: initialHabits };

    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "version" in parsed &&
      parsed.version === SCHEMA_VERSION &&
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
      isHabitsState(parsed.state.habits)
    ) {
      return {
        profile: parsed.state.profile,
        calendar: { selectedDate: parsed.state.calendar.selectedDate },
        habits: parsed.state.habits,
      };
    }
  } catch (error) {
    console.error("Не удалось прочитать сохранённое состояние приложения.", error);
  }

  return { profile: initialProfile, calendar: initialCalendar, habits: initialHabits };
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
