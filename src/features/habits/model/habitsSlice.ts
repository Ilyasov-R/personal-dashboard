import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { compareLocalDates } from "../../calendar/lib/dates";
import { isHabitVisible, type Habit, type HabitsState } from "../lib/habits";

export const initialHabits: HabitsState = {
  items: [],
  doneByDate: {},
};

type AddHabitPayload = {
  habit: Habit;
};

type ToggleHabitPayload = {
  habitId: string;
  date: string;
  today: string;
};

const habitsSlice = createSlice({
  name: "habits",
  initialState: initialHabits,
  reducers: {
    addHabit: (state, action: PayloadAction<AddHabitPayload>) => {
      state.items.push(action.payload.habit);
    },
    toggleHabit: (state, action: PayloadAction<ToggleHabitPayload>) => {
      const { habitId, date, today } = action.payload;
      const habit = state.items.find((item) => item.id === habitId);
      if (!habit || !isHabitVisible(habit, date) || compareLocalDates(date, today) > 0) return;

      const marked = state.doneByDate[date] ?? [];
      state.doneByDate[date] = marked.includes(habitId)
        ? marked.filter((id) => id !== habitId)
        : [...marked, habitId];
    },
    archiveHabit: (state, action: PayloadAction<string>) => {
      const habit = state.items.find((item) => item.id === action.payload);
      if (habit) habit.archived = true;
    },
  },
});

export const { addHabit, toggleHabit, archiveHabit } = habitsSlice.actions;
export default habitsSlice.reducer;
