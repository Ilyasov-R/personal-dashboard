import { isProfile } from "../features/profile/lib/profile";
import { initialProfile } from "../features/profile/model/profileSlice";

const STORAGE_KEY = "personal-calendar-news";
const SCHEMA_VERSION = 1;

export type PersistedState = {
  profile: typeof initialProfile;
};

export function loadPersistedState(): PersistedState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { profile: initialProfile };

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
      isProfile(parsed.state.profile)
    ) {
      return { profile: parsed.state.profile };
    }
  } catch (error) {
    console.error("Не удалось прочитать сохранённое состояние приложения.", error);
  }

  return { profile: initialProfile };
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
