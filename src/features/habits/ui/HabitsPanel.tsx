import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  addHabit,
  archiveHabit,
  toggleHabit,
} from "../model/habitsSlice";
import { calculateHabitStreak, isHabitVisible } from "../lib/habits";
import { formatLocalDate, isFutureDate } from "../../calendar/lib/dates";
import styles from "./HabitsPanel.module.css";

function createHabitId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `habit-${Date.now()}`;
}

function HabitsPanel() {
  const dispatch = useAppDispatch();
  const selectedDate = useAppSelector((state) => state.calendar.selectedDate);
  const habits = useAppSelector((state) => state.habits);
  const [title, setTitle] = useState("");
  const today = formatLocalDate(new Date());
  const future = isFutureDate(selectedDate, today);
  const visibleHabits = habits.items.filter((habit) =>
    isHabitVisible(habit, selectedDate, habits.doneByDate, today),
  );

  return (
    <div className={styles.panel}>
      <p className={styles.date}>Выбранный день: <strong>{selectedDate}</strong></p>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          const trimmedTitle = title.trim();
          if (!trimmedTitle) return;
          dispatch(addHabit({
            habit: {
              id: createHabitId(),
              title: trimmedTitle,
              createdAt: today,
              archived: false,
            },
          }));
          setTitle("");
        }}
      >
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Новая привычка"
          maxLength={80}
        />
        <button type="submit">Добавить</button>
      </form>

      {future && (
        <p className={styles.notice} role="status">
          В будущем отмечать привычки нельзя.
        </p>
      )}

      {visibleHabits.length === 0 ? (
        <p className={styles.empty}>Для этого дня нет привычек.</p>
      ) : (
        <ul className={styles.list}>
          {visibleHabits.map((habit) => {
            const done = habits.doneByDate[selectedDate]?.includes(habit.id) ?? false;
            const streak = calculateHabitStreak(habit.id, habits.doneByDate, today);
            const markedDates = Object.keys(habits.doneByDate)
              .filter((date) => habits.doneByDate[date].includes(habit.id))
              .sort()
              .reverse();

            return (
              <li className={styles.item} key={habit.id}>
                <button
                  type="button"
                  className={[styles.check, done ? styles.done : ""].join(" ")}
                  onClick={() => dispatch(toggleHabit({
                    habitId: habit.id,
                    date: selectedDate,
                    today,
                  }))}
                  disabled={future || habit.archived}
                  aria-pressed={done}
                >
                  {done ? "✓" : ""}
                </button>
                <div className={styles.info}>
                  <strong>{habit.title}</strong>
                  <span>Серия: {streak} дн.</span>
                  {markedDates.length > 0 && (
                    <span title={markedDates.join(", ")}>
                      Отметок: {markedDates.length}
                    </span>
                  )}
                </div>
                {habit.archived ? (
                  <span className={styles.archiveStatus}>Архив</span>
                ) : (
                  <button
                    type="button"
                    className={styles.archive}
                    onClick={() => dispatch(archiveHabit(habit.id))}
                    aria-label={`Удалить привычку ${habit.title}`}
                  >
                    Удалить
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default HabitsPanel;
