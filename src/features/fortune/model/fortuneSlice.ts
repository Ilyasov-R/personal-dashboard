import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { compareLocalDates } from "../../calendar/lib/dates";
import { initialFortune, type FortuneState } from "../lib/fortune";

type TarotPayload = {
  date: string;
  card: string;
  today: string;
};

type DicePayload = {
  date: string;
  roll: number;
  today: string;
};

const fortuneSlice = createSlice({
  name: "fortune",
  initialState: initialFortune,
  reducers: {
    chooseTarot: (state, action: PayloadAction<TarotPayload>) => {
      if (
        compareLocalDates(action.payload.date, action.payload.today) <= 0 &&
        !state.tarotByDate[action.payload.date]
      ) {
        state.tarotByDate[action.payload.date] = action.payload.card;
      }
    },
    addDiceRoll: (state, action: PayloadAction<DicePayload>) => {
      if (compareLocalDates(action.payload.date, action.payload.today) > 0) return;
      const rolls = state.diceByDate[action.payload.date] ?? [];
      state.diceByDate[action.payload.date] = [...rolls, action.payload.roll].slice(-5);
    },
  },
});

export type { FortuneState };
export { initialFortune };
export const { chooseTarot, addDiceRoll } = fortuneSlice.actions;
export default fortuneSlice.reducer;
