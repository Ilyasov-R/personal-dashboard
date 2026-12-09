import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../features/profile/model/profileSlice";
import calendarReducer from "../features/calendar/model/calendarSlice";
import habitsReducer from "../features/habits/model/habitsSlice";
import fortuneReducer from "../features/fortune/model/fortuneSlice";
import newsReactionsReducer from "../features/news/model/newsSlice";
import { newsApi } from "../features/news/model/newsApi";
import { loadPersistedState, savePersistedState } from "./persistence";

export const store = configureStore({
  reducer: {
    profile: profileReducer,
    calendar: calendarReducer,
    habits: habitsReducer,
    fortune: fortuneReducer,
    newsReactions: newsReactionsReducer,
    [newsApi.reducerPath]: newsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(newsApi.middleware),
  preloadedState: loadPersistedState(),
});

store.subscribe(() => {
  const state = store.getState();
  savePersistedState({
    profile: state.profile,
    calendar: state.calendar,
    habits: state.habits,
    fortune: state.fortune,
    newsReactions: state.newsReactions,
  });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
