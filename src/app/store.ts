import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../features/profile/model/profileSlice";
import { loadPersistedState, savePersistedState } from "./persistence";

export const store = configureStore({
  reducer: {
    profile: profileReducer,
  },
  preloadedState: loadPersistedState(),
});

store.subscribe(() => {
  savePersistedState({ profile: store.getState().profile });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
