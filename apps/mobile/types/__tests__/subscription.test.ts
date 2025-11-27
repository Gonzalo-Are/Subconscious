import { newSubscriptionInputSchema } from "../subscription";

describe("newSubscriptionInputSchema", () => {
  const valid = {
    name: "Netflix",
    amountCents: 1299,
    occurrence: "monthly" as const,
    firstChargeDate: "2025-01-15",
  };

  it("accepts a valid input", () => {
    const result = newSubscriptionInputSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("rejects when name is missing", () => {
    const { name, ...rest } = valid;
    const result = newSubscriptionInputSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects negative amountCents", () => {
    const result = newSubscriptionInputSchema.safeParse({ ...valid, amountCents: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects when amountCents is missing", () => {
    const { amountCents, ...rest } = valid;
    const result = newSubscriptionInputSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("rejects invalid firstChargeDate format", () => {
    const result = newSubscriptionInputSchema.safeParse({
      ...valid,
      firstChargeDate: "15/01/2025",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid occurrence value", () => {
    const result = newSubscriptionInputSchema.safeParse({
      ...valid,
      occurrence: "daily",
    });
    expect(result.success).toBe(false);
  });
});
