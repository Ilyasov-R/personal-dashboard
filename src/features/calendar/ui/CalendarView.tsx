import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { selectDate } from "../model/calendarSlice";
import {
  formatLocalDate,
  fromLocalDate,
  getMonthGridDays,
  parseLocalDate,
} from "../lib/dates";
import styles from "./CalendarView.module.css";

const monthFormatter = new Intl.DateTimeFormat("ru-RU", {
  month: "long",
  year: "numeric",
});
const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function CalendarView() {
  const dispatch = useAppDispatch();
  const selectedDate = useAppSelector((state) => state.calendar.selectedDate);
  const doneByDate = useAppSelector((state) => state.habits.doneByDate);
  const initialMonth = fromLocalDate(selectedDate) ?? new Date();
  const [month, setMonth] = useState(
    new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1),
  );
  const today = formatLocalDate(new Date());
  const days = getMonthGridDays(month);

  function changeMonth(amount: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.controls}>
        <button type="button" onClick={() => changeMonth(-1)} aria-label="Предыдущий месяц">
          ←
        </button>
        <strong>{monthFormatter.format(month)}</strong>
        <button type="button" onClick={() => changeMonth(1)} aria-label="Следующий месяц">
          →
        </button>
      </div>
      <div className={styles.weekdays} aria-hidden="true">
        {weekDays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className={styles.grid}>
        {days.map((date) => {
          const parsed = parseLocalDate(date);
          if (!parsed) return null;
          const inMonth = parsed.month === month.getMonth() + 1;
          const markedCount = doneByDate[date]?.length ?? 0;
          return (
            <button
              type="button"
              key={date}
              className={[
                styles.day,
                !inMonth ? styles.outside : "",
                date === selectedDate ? styles.selected : "",
                date === today ? styles.today : "",
              ].join(" ")}
              onClick={() => dispatch(selectDate(date))}
              aria-label={`${date}${markedCount > 0 ? `, отмечено привычек: ${markedCount}` : ""}`}
              aria-pressed={date === selectedDate}
            >
              <span>{parsed.day}</span>
              {markedCount > 0 && <span className={styles.mark} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CalendarView;
