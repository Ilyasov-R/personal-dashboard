import { isFutureDate, parseLocalDate } from "../../calendar/lib/dates";

export type FortuneState = {
  tarotByDate: Record<string, string>;
  diceByDate: Record<string, number[]>;
};

export const initialFortune: FortuneState = {
  tarotByDate: {},
  diceByDate: {},
};

const tarotCards = [
  "Маг",
  "Верховная жрица",
  "Императрица",
  "Император",
  "Иерофант",
  "Влюбленные",
  "Колесница",
  "Сила",
  "Отшельник",
  "Колесо Фортуны",
  "Справедливость",
  "Солнце",
] as const;

const horoscopeText = [
  "День благоприятен для спокойного шага и точного приоритета.",
  "Обратите внимание на случайные подсказки окружающих.",
  "Лучше уделить время начатым делам, а не новым проектам.",
  "Спокойный разговор поможет снять лишнее напряжение.",
  "Ваше внимание особенно важно в общении с близкими.",
  "Не торопите результат: последовательность принесет уверенность.",
] as const;

const intentionText = [
  "Сохранять ровный темп и не дробить внимание.",
  "Сделать одно важное дело без спешки.",
  "Замечать поддержку и отвечать доброжелательно.",
  "Дать себе паузу перед принятием решения.",
  "Говорить прямо, но бережно.",
  "Закончить начатое и отпустить лишнее.",
] as const;

function hashText(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function getDailyIntention(date: string, zodiac: string | null): string {
  if (!parseLocalDate(date)) return intentionText[0];
  const index = hashText(`${date}:${zodiac ?? "нет знака"}`) % intentionText.length;
  return intentionText[index];
}

export function getDailyHoroscope(date: string, zodiac: string | null): string {
  if (!parseLocalDate(date)) return horoscopeText[0];
  const index = hashText(`${zodiac ?? "нет знака"}:${date}`) % horoscopeText.length;
  return horoscopeText[index];
}

export function getTarotChoices(date: string): readonly string[] {
  if (!parseLocalDate(date)) return tarotCards.slice(0, 3);
  const start = hashText(date) % tarotCards.length;
  return [
    tarotCards[start],
    tarotCards[(start + 4) % tarotCards.length],
    tarotCards[(start + 9) % tarotCards.length],
  ];
}

export function getCardForChoice(date: string, choice: number): string {
  const choices = getTarotChoices(date);
  if (choice >= 0 && choice < choices.length) return choices[choice];
  return choices[0];
}

export function rollDice(): number {
  if (globalThis.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    globalThis.crypto.getRandomValues(values);
    return (values[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

export function isFortuneAvailable(date: string, today: string): boolean {
  return parseLocalDate(date) !== null && !isFutureDate(date, today);
}

export function isFortuneState(value: unknown): value is FortuneState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as Record<string, unknown>;
  if (typeof state.tarotByDate !== "object" || state.tarotByDate === null) return false;
  if (typeof state.diceByDate !== "object" || state.diceByDate === null) return false;

  const tarotValid = Object.entries(state.tarotByDate).every(
    ([date, card]) =>
      parseLocalDate(date) !== null &&
      typeof card === "string" &&
      tarotCards.some((tarotCard) => tarotCard === card),
  );
  const diceValid = Object.entries(state.diceByDate).every(
    ([date, rolls]) =>
      parseLocalDate(date) !== null &&
      Array.isArray(rolls) &&
      rolls.length <= 5 &&
      rolls.every((roll) => typeof roll === "number" && roll >= 1 && roll <= 6),
  );

  return tarotValid && diceValid;
}
