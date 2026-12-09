import { describe, expect, it } from "vitest";
import {
  calculateAge,
  getZodiacSign,
  validateProfile,
  type Profile,
} from "./profile";

const today = new Date(2026, 11, 8);

describe("profile calculations", () => {
  it("calculates age before and on the birthday", () => {
    expect(calculateAge("2000-12-09", today)).toBe(25);
    expect(calculateAge("2000-12-08", today)).toBe(26);
  });

  it("calculates all zodiac sign boundaries", () => {
    const boundaries = [
      ["01-19", "Козерог"],
      ["01-20", "Водолей"],
      ["02-18", "Водолей"],
      ["02-19", "Рыбы"],
      ["03-20", "Рыбы"],
      ["03-21", "Овен"],
      ["04-19", "Овен"],
      ["04-20", "Телец"],
      ["05-20", "Телец"],
      ["05-21", "Близнецы"],
      ["06-20", "Близнецы"],
      ["06-21", "Рак"],
      ["07-22", "Рак"],
      ["07-23", "Лев"],
      ["08-22", "Лев"],
      ["08-23", "Дева"],
      ["09-22", "Дева"],
      ["09-23", "Весы"],
      ["10-22", "Весы"],
      ["10-23", "Скорпион"],
      ["11-21", "Скорпион"],
      ["11-22", "Стрелец"],
      ["12-21", "Стрелец"],
      ["12-22", "Козерог"],
    ];

    for (const [date, sign] of boundaries) {
      expect(getZodiacSign(`2000-${date}`)).toBe(sign);
    }
  });

  it("accepts valid dates through age 120 and rejects invalid, future, or older dates", () => {
    const valid: Profile = { name: "", birthDate: "1906-12-08", interests: [] };
    expect(validateProfile(valid, today)).toEqual({});
    expect(validateProfile({ ...valid, birthDate: "1905-12-07" }, today)).toHaveProperty(
      "birthDate",
    );
    expect(validateProfile({ ...valid, birthDate: "2027-01-01" }, today)).toHaveProperty(
      "birthDate",
    );
    expect(validateProfile({ ...valid, birthDate: "2026-02-30" }, today)).toHaveProperty(
      "birthDate",
    );
    expect(validateProfile({ ...valid, birthDate: "" }, today)).toHaveProperty("birthDate");
  });

  it("rejects impossible dates in profile calculations", () => {
    expect(calculateAge("2026-02-30", today)).toBeNull();
    expect(getZodiacSign("2026-02-30")).toBeNull();
    expect(
      validateProfile(
        { name: "", birthDate: "2026-02-30", interests: [] },
        today,
      ),
    ).toHaveProperty("birthDate");
  });
});
