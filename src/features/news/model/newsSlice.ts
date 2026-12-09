import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { NewsReaction, NewsReactions } from "../lib/news";

export type NewsReactionsState = {
  reactions: NewsReactions;
};

export const initialNewsReactions: NewsReactionsState = { reactions: {} };

const newsSlice = createSlice({
  name: "newsReactions",
  initialState: initialNewsReactions,
  reducers: {
    toggleReaction: (
      state,
      action: PayloadAction<{ articleId: string; reaction: NewsReaction }>,
    ) => {
      const { articleId, reaction } = action.payload;
      const current = state.reactions[articleId];
      const normalize = (value: NewsReaction["value"]) =>
        value === "interested" || value === 1 ? "interested" : "not_interested";
      if (
        current &&
        normalize(current.value) === normalize(reaction.value)
      ) {
        delete state.reactions[articleId];
      } else {
        state.reactions[articleId] = reaction;
      }
    },
    resetReactions: (state) => {
      state.reactions = {};
    },
  },
});

export const { toggleReaction, resetReactions } = newsSlice.actions;
export default newsSlice.reducer;
