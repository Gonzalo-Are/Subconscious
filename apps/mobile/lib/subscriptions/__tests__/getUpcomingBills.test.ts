import { getNextChargeDate } from "../getNextChargeDate";
import { getUpcomingBills } from "../getUpcomingBills";

describe("Upcoming Bills Logic", () => {
  const mockToday = new Date("2025-01-01T00:00:00Z");

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(mockToday);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test("no subscriptions → []", () => {
    expect(getUpcomingBills([])).toEqual([]);
  });

  test("sorts bills by soonest first (within window)", () => {
    const subs = [
      {
        id: "1",
        name: "B",
        firstChargeDate: "2024-12-10",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "2",
        name: "A",
        firstChargeDate: "2024-12-01",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "3",
        name: "C",
        firstChargeDate: "2024-12-20",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
    ];

    const result = getUpcomingBills(subs, 60);

    expect(result.map((s) => s.name)).toEqual(["A", "B", "C"]);
  });

  test("returns all bills within the 7-day window", () => {
    const subs = [
      {
        id: "1",
        name: "A",
        firstChargeDate: "2024-12-01",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "2",
        name: "B",
        firstChargeDate: "2024-12-02",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "3",
        name: "C",
        firstChargeDate: "2024-12-03",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "4",
        name: "D",
        firstChargeDate: "2024-12-04",
        occurrence: "monthly" as const,
        amountCents: 100,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
      },
    ];

    const result = getUpcomingBills(subs);

    expect(result.length).toBe(4);
  });
});
