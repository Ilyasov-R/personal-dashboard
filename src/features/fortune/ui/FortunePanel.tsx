import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { formatLocalDate, isFutureDate } from "../../calendar/lib/dates";
import { getZodiacSign } from "../../profile/lib/profile";
import { addDiceRoll, chooseTarot } from "../model/fortuneSlice";
import {
  getCardForChoice,
  getDailyHoroscope,
  getDailyIntention,
  getTarotChoices,
  rollDice,
} from "../lib/fortune";
import styles from "./FortunePanel.module.css";

function FortunePanel() {
  const dispatch = useAppDispatch();
  const selectedDate = useAppSelector((state) => state.calendar.selectedDate);
  const birthDate = useAppSelector((state) => state.profile.birthDate);
  const fortune = useAppSelector((state) => state.fortune);
  const today = formatLocalDate(new Date());
  const future = isFutureDate(selectedDate, today);
  const zodiac = getZodiacSign(birthDate);
  const tarotChoices = getTarotChoices(selectedDate);
  const chosenCard = fortune.tarotByDate[selectedDate];
  const diceRolls = fortune.diceByDate[selectedDate] ?? [];

  function chooseCard(index: number) {
    dispatch(chooseTarot({
      date: selectedDate,
      card: getCardForChoice(selectedDate, index),
      today,
    }));
  }

  function throwDice() {
    dispatch(addDiceRoll({
      date: selectedDate,
      roll: rollDice(),
      today,
    }));
  }

  return (
    <div className={styles.panel}>
      <p className={styles.date}>
        Выбранный день: <strong>{selectedDate}</strong>
      </p>
      <p className={styles.entertainment}>
        Развлекательный раздел. Результаты не предсказывают будущее.
      </p>
      {future ? (
        <p className={styles.notice}>
          Для будущих дат доступны установка и гороскоп; Таро и кубик недоступны.
        </p>
      ) : null}

      <div className={styles.section}>
        <h3>Установка на день</h3>
        <p className={styles.text}>{getDailyIntention(selectedDate, zodiac)}</p>
      </div>

      <div className={styles.section}>
        <h3>Гороскоп</h3>
        <p className={styles.text}>
          {zodiac
            ? `${zodiac}: ${getDailyHoroscope(selectedDate, zodiac)}`
            : getDailyHoroscope(selectedDate, null)}
        </p>
        {!zodiac ? (
          <p className={styles.rule}>Укажите дату рождения в профиле для знака зодиака.</p>
        ) : null}
      </div>

      <div className={styles.section}>
        <h3>Таро</h3>
        {chosenCard ? (
          <p className={styles.result}>Ваша карта: {chosenCard}</p>
        ) : (
          <div className={styles.choices}>
            {tarotChoices.map((choice, index) => (
              <button
                type="button"
                className={styles.card}
                key={choice}
                disabled={future}
                onClick={() => chooseCard(index)}
              >
                Карта {index + 1}
              </button>
            ))}
          </div>
        )}
        <p className={styles.rule}>
          На день доступна одна карта: повторный выбор покажет тот же результат.
        </p>
      </div>

      <div className={styles.section}>
        <h3>Кубик</h3>
        <button
          type="button"
          className={styles.diceButton}
          disabled={future}
          onClick={throwDice}
        >
          Бросить кубик
        </button>
        {diceRolls.length > 0 ? (
          <ul className={styles.rolls}>
            {diceRolls.map((roll, index) => (
              <li key={index}>{roll}</li>
            ))}
          </ul>
        ) : null}
        <p className={styles.rule}>
          Бросков без ограничений. Сохраняются последние 5 за выбранный день.
        </p>
      </div>
    </div>
  );
}

export default FortunePanel;
