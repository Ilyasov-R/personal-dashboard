import { describe, expect, it } from "vitest";
import {
  addDays,
  formatLocalDate,
  getMonthGridDays,
  isFutureDate,
  parseLocalDate,
} from "./dates";

describe("calendar date helpers", () => {
  it("formats dates without UTC conversion", () => {
    expect(formatLocalDate(new Date(2026, 11, 8, 23, 30))).toBe("2026-12-08");
  });

  it("validates real calendar dates", () => {
    expect(parseLocalDate("2024-02-29")).not.toBeNull();
    expect(parseLocalDate("2026-02-29")).toBeNull();
    expect(parseLocalDate("2026-13-01")).toBeNull();
  });

  it("moves across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("detects future dates", () => {
    expect(isFutureDate("2026-12-09", "2026-12-08")).toBe(true);
    expect(isFutureDate("2026-12-08", "2026-12-08")).toBe(false);
  });

  it("builds a Monday-first six-week calendar grid", () => {
    const days = getMonthGridDays(new Date(2026, 11, 1));
    expect(days).toHaveLength(42);
    expect(days[0]).toBe("2026-11-30");
    expect(days[41]).toBe("2027-01-10");
  });
});
