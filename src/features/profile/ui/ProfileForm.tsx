import { useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  calculateAge,
  formatLocalDate,
  getZodiacSign,
  validateProfile,
  type Profile,
  type ProfileErrors,
} from "../lib/profile";
import { saveProfile } from "../model/profileSlice";
import styles from "./ProfileForm.module.css";

const interestOptions = [
  "Общество",
  "Технологии",
  "Наука",
  "Культура",
  "Спорт",
  "Экономика",
  "Здоровье",
  "Путешествия",
];

function getAgeLabel(age: number): string {
  const lastTwoDigits = age % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return "лет";

  switch (age % 10) {
    case 1:
      return "год";
    case 2:
    case 3:
    case 4:
      return "года";
    default:
      return "лет";
  }
}

function ProfileForm() {
  const dispatch = useAppDispatch();
  const savedProfile = useAppSelector((state) => state.profile);
  const [form, setForm] = useState<Profile>(savedProfile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [saved, setSaved] = useState(false);
  const today = formatLocalDate(new Date());
  const age = calculateAge(savedProfile.birthDate);
  const zodiac = getZodiacSign(savedProfile.birthDate);

  function toggleInterest(interest: string) {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateProfile(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    dispatch(saveProfile({ ...form, name: form.name.trim() }));
    setSaved(true);
  }

  return (
    <div className={styles.profile}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.field}>
          <span>Имя</span>
          <input
            autoComplete="name"
            value={form.name}
            onChange={(event) => {
              setForm({ ...form, name: event.target.value });
              setSaved(false);
            }}
            placeholder="Как к вам обращаться"
          />
        </label>

        <label className={styles.field}>
          <span>Дата рождения</span>
          <input
            type="date"
            max={today}
            value={form.birthDate}
            aria-invalid={Boolean(errors.birthDate)}
            aria-describedby={errors.birthDate ? "birth-date-error" : undefined}
            onChange={(event) => {
              setForm({ ...form, birthDate: event.target.value });
              setErrors({});
              setSaved(false);
            }}
          />
          {errors.birthDate && (
            <span className={styles.error} id="birth-date-error" role="alert">
              {errors.birthDate}
            </span>
          )}
        </label>

        <fieldset className={styles.interests}>
          <legend>Интересы</legend>
          <div className={styles.options}>
            {interestOptions.map((interest) => (
              <label className={styles.option} key={interest}>
                <input
                  type="checkbox"
                  checked={form.interests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                />
                <span>{interest}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button className={styles.submit} type="submit">
          Сохранить профиль
        </button>
        {saved && <p className={styles.confirmation}>Профиль сохранён.</p>}
      </form>

      {age !== null && zodiac && (
        <div className={styles.summary} aria-live="polite">
          <p>
            <strong>{savedProfile.name || "Ваш профиль"}</strong>
          </p>
          <p>
            {age} {getAgeLabel(age)} · {zodiac}
          </p>
          <p>
            Интересы:{" "}
            {savedProfile.interests.length > 0
              ? savedProfile.interests.join(", ")
              : "не выбраны"}
          </p>
        </div>
      )}
    </div>
  );
}

export default ProfileForm;
