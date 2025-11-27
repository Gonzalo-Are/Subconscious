import { formatAmountCents } from "../money";

describe("formatAmountCents", () => {
  it("formats zero", () => {
    expect(formatAmountCents(0)).toBe("$0.00");
  });
  it("formats typical amounts", () => {
    expect(formatAmountCents(199)).toBe("$1.99");
    expect(formatAmountCents(12345)).toBe("$123.45");
  });
  it("handles rounding to two decimals", () => {
    expect(formatAmountCents(1)).toBe("$0.01");
    expect(formatAmountCents(10)).toBe("$0.10");
  });
  it("formats large values", () => {
    expect(formatAmountCents(100000)).toBe("$1000.00");
  });
});
