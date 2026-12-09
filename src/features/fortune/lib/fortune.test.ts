import { describe, expect, it } from "vitest";
import {
  getCardForChoice,
  getDailyHoroscope,
  getDailyIntention,
  getTarotChoices,
  isFortuneAvailable,
  isFortuneState,
} from "./fortune";

describe("fortune calculations", () => {
  it("returns deterministic horoscope and intention", () => {
    expect(getDailyHoroscope("2026-12-09", "Овен")).toBe(
      getDailyHoroscope("2026-12-09", "Овен"),
    );
    expect(getDailyIntention("2026-12-09", "Овен")).toBe(
      getDailyIntention("2026-12-09", "Овен"),
    );
  });

  it("returns the same tarot card for the same choice", () => {
    const choices = getTarotChoices("2026-12-09");
    expect(choices).toHaveLength(3);
    expect(getCardForChoice("2026-12-09", 1)).toBe(choices[1]);
  });

  it("allows fortune for today and past, but not future", () => {
    expect(isFortuneAvailable("2026-12-09", "2026-12-09")).toBe(true);
    expect(isFortuneAvailable("2026-12-08", "2026-12-09")).toBe(true);
    expect(isFortuneAvailable("2026-12-10", "2026-12-09")).toBe(false);
  });

  it("validates persisted fortune state", () => {
    expect(isFortuneState({
      tarotByDate: { "2026-12-09": "Маг" },
      diceByDate: { "2026-12-09": [1, 6] },
    })).toBe(true);
    expect(isFortuneState({
      tarotByDate: { "2026-12-09": "Неизвестная карта" },
      diceByDate: {},
    })).toBe(false);
  });
});
