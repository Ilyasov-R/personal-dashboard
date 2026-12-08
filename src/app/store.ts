import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../features/profile/model/profileSlice";
import calendarReducer from "../features/calendar/model/calendarSlice";
import habitsReducer from "../features/habits/model/habitsSlice";
import { loadPersistedState, savePersistedState } from "./persistence";

export const store = configureStore({
  reducer: {
    profile: profileReducer,
    calendar: calendarReducer,
    habits: habitsReducer,
  },
  preloadedState: loadPersistedState(),
});

store.subscribe(() => {
  const state = store.getState();
  savePersistedState({
    profile: state.profile,
    calendar: state.calendar,
    habits: state.habits,
  });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
