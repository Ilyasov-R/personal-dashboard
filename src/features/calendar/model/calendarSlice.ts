import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { formatLocalDate } from "../../calendar/lib/dates";

export type CalendarState = {
  selectedDate: string;
};

export const initialCalendar: CalendarState = {
  selectedDate: formatLocalDate(new Date()),
};

const calendarSlice = createSlice({
  name: "calendar",
  initialState: initialCalendar,
  reducers: {
    selectDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
  },
});

export const { selectDate } = calendarSlice.actions;
export default calendarSlice.reducer;
