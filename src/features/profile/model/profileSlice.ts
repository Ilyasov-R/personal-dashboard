import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Profile } from "../lib/profile";

export const initialProfile: Profile = {
  name: "",
  birthDate: "",
  interests: [],
};

const profileSlice = createSlice({
  name: "profile",
  initialState: initialProfile,
  reducers: {
    saveProfile: (_state, action: PayloadAction<Profile>) => action.payload,
  },
});

export const { saveProfile } = profileSlice.actions;
export default profileSlice.reducer;
