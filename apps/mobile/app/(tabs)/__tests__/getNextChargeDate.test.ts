import { getNextChargeDate } from "../utils/getNextChargeDate";

describe("getNextChargeDate", () => {
  const mockToday = new Date("2025-01-01T00:00:00Z");

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(mockToday);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test("returns same day if today", () => {
    expect(getNextChargeDate("2025-01-01", "monthly").toISOString().slice(0, 10)).toBe(
      "2025-01-01",
    );
  });

  test("rolls over monthly when date has passed", () => {
    expect(getNextChargeDate("2024-12-01", "monthly").toISOString().slice(0, 10)).toBe(
      "2025-01-01",
    );
  });

  test("rolls over weekly (7 days)", () => {
    expect(getNextChargeDate("2024-12-25", "weekly").toISOString().slice(0, 10)).toBe("2025-01-01");
  });

  test("rolls over yearly (1 year)", () => {
    expect(getNextChargeDate("2024-01-01", "yearly").toISOString().slice(0, 10)).toBe("2025-01-01");
  });

  test("defaults to monthly when occurrence is empty", () => {
    expect(getNextChargeDate("2024-12-01", "").toISOString().slice(0, 10)).toBe("2025-01-01");
  });
});
