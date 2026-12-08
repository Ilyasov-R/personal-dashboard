export type Profile = {
  name: string;
  birthDate: string;
  interests: string[];
};

export type ProfileErrors = {
  birthDate?: string;
};

const zodiacSigns = [
  { name: "Козерог", start: [1, 1], end: [1, 19] },
  { name: "Водолей", start: [1, 20], end: [2, 18] },
  { name: "Рыбы", start: [2, 19], end: [3, 20] },
  { name: "Овен", start: [3, 21], end: [4, 19] },
  { name: "Телец", start: [4, 20], end: [5, 20] },
  { name: "Близнецы", start: [5, 21], end: [6, 20] },
  { name: "Рак", start: [6, 21], end: [7, 22] },
  { name: "Лев", start: [7, 23], end: [8, 22] },
  { name: "Дева", start: [8, 23], end: [9, 22] },
  { name: "Весы", start: [9, 23], end: [10, 22] },
  { name: "Скорпион", start: [10, 23], end: [11, 21] },
  { name: "Стрелец", start: [11, 22], end: [12, 21] },
  { name: "Козерог", start: [12, 22], end: [12, 31] },
] as const;

function parseDate(date: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ][month - 1];

  if (!daysInMonth || day < 1 || day > daysInMonth) return null;

  return { year, month, day };
}

function localDateParts(date: Date) {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

export function formatLocalDate(date: Date): string {
  const { year, month, day } = localDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function calculateAge(birthDate: string, today = new Date()): number | null {
  const birth = parseDate(birthDate);
  if (!birth) return null;

  const current = localDateParts(today);
  if (
    birth.year > current.year ||
    (birth.year === current.year &&
      (birth.month > current.month || (birth.month === current.month && birth.day > current.day)))
  ) {
    return null;
  }

  let age = current.year - birth.year;
  if (
    current.month < birth.month ||
    (current.month === birth.month && current.day < birth.day)
  ) {
    age -= 1;
  }
  return age;
}

export function getZodiacSign(birthDate: string): string | null {
  const birth = parseDate(birthDate);
  if (!birth) return null;

  return (
    zodiacSigns.find(({ start, end }) => {
      const afterStart =
        birth.month > start[0] || (birth.month === start[0] && birth.day >= start[1]);
      const beforeEnd =
        birth.month < end[0] || (birth.month === end[0] && birth.day <= end[1]);
      return afterStart && beforeEnd;
    })?.name ?? null
  );
}

export function validateProfile(
  profile: Profile,
  today = new Date(),
): ProfileErrors {
  const age = calculateAge(profile.birthDate, today);
  if (age === null) {
    return { birthDate: "Укажите существующую дату рождения не позднее сегодняшнего дня." };
  }
  if (age > 120) {
    return { birthDate: "Возраст не может превышать 120 лет." };
  }
  return {};
}

export function isProfile(value: unknown): value is Profile {
  if (typeof value !== "object" || value === null) return false;
  const profile = value as Record<string, unknown>;
  return (
    typeof profile.name === "string" &&
    typeof profile.birthDate === "string" &&
    Array.isArray(profile.interests) &&
    profile.interests.every((interest) => typeof interest === "string")
  );
}
