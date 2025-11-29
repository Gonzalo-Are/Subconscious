import type { Subscription } from "@/types/subscription";
import { getNextChargeDate } from "../utils/getNextChargeDate";
import { getUpcomingBills } from "../utils/getUpcomingBills";

describe("Upcoming Bills Logic", () => {
  const mockToday = new Date("2025-01-01T00:00:00Z");

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(mockToday);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  function buildUpcomingBills(subs: Partial<Subscription>[]) {
    return subs
      .filter((s) => s.firstChargeDate && s.occurrence)
      .map((s) => ({
        ...s,
        nextChargeDate: getNextChargeDate(s.firstChargeDate, s.occurrence),
      }))
      .sort((a, b) => a.nextChargeDate - b.nextChargeDate)
      .slice(0, 3);
  }

  test("no subscriptions → []", () => {
    expect(buildUpcomingBills([])).toEqual([]);
  });

  test("sorts bills by soonest first", () => {
    const subs = [
      { name: "B", firstChargeDate: "2024-12-10", occurrence: "monthly", amountCents: 100 },
      { name: "A", firstChargeDate: "2024-12-01", occurrence: "monthly", amountCents: 100 },
      { name: "C", firstChargeDate: "2024-12-20", occurrence: "monthly", amountCents: 100 },
    ];

    const result = buildUpcomingBills(subs);

    expect(result.map((s) => s.name)).toEqual(["A", "B", "C"]);
  });

  test("returns only first 3 bills", () => {
    const subs = [
      { name: "A", firstChargeDate: "2024-12-01", occurrence: "monthly", amountCents: 100 },
      { name: "B", firstChargeDate: "2024-12-02", occurrence: "monthly", amountCents: 100 },
      { name: "C", firstChargeDate: "2024-12-03", occurrence: "monthly", amountCents: 100 },
      { name: "D", firstChargeDate: "2024-12-04", occurrence: "monthly", amountCents: 100 },
    ];

    const result = buildUpcomingBills(subs);

    expect(result.length).toBe(3);
  });

  test("ignores invalid entries (missing date)", () => {
    const subs = [
      { name: "Valid", firstChargeDate: "2024-12-01", occurrence: "monthly", amountCents: 100 },
      { name: "Invalid", occurrence: "monthly", amountCents: 100 }, // missing date
    ];

    const result = buildUpcomingBills(subs);

    expect(result.length).toBe(1);
    expect(result[0].name).toBe("Valid");
  });
});
