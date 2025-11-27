interface Subscription {
  amountCents: number;
}

function computePercentUsed(subscriptions: Subscription[], budgetCents: number) {
  const spent = subscriptions.reduce((sum, sub) => sum + sub.amountCents / 100, 0);

  const numericBudget = budgetCents / 100 || 0;

  const percentUsed = numericBudget > 0 ? Math.min((spent / numericBudget) * 100, 100) : 0;

  return { spent, numericBudget, percentUsed };
}

describe("Budget Percent Calculations", () => {
  test("no budget set → percentUsed = 0", () => {
    const subs = [{ amountCents: 2000 }]; // $20
    const { percentUsed } = computePercentUsed(subs, 0);
    expect(percentUsed).toBe(0);
  });

  test("under budget", () => {
    const subs = [{ amountCents: 5000 }]; // $50
    const { percentUsed } = computePercentUsed(subs, 10000); // $100
    expect(percentUsed).toBe(50);
  });

  test("exact budget", () => {
    const subs = [{ amountCents: 10000 }]; // $100
    const { percentUsed } = computePercentUsed(subs, 10000);
    expect(percentUsed).toBe(100);
  });

  test("over budget is capped at 100%", () => {
    const subs = [{ amountCents: 12000 }]; // $120
    const { percentUsed } = computePercentUsed(subs, 10000);
    expect(percentUsed).toBe(100);
  });

  test("no subscriptions → spent = 0 → percentUsed = 0", () => {
    const subs: Subscription[] = [];
    const { percentUsed } = computePercentUsed(subs, 10000);
    expect(percentUsed).toBe(0);
  });
});
