import type { Subscription } from "@/types/subscription";

export function doesSubscriptionChargeInMonth(
  subscription: Subscription,
  targetMonthIndex: number,
  targetYear: number,
): boolean {
  const startDate = new Date(subscription.firstChargeDate);
  const endOfTargetMonth = new Date(targetYear, targetMonthIndex + 1, 0);

  // subscription must have started before or during the target month
  const hasStartedBeforeOrDuringMonth = startDate <= endOfTargetMonth;

  let chargesInMonth = false;

  if (hasStartedBeforeOrDuringMonth) {
    if (subscription.occurrence === "monthly") {
      chargesInMonth = true;
    } else if (subscription.occurrence === "yearly") {
      // yearly subscriptions charge on the anniversary month, so we check if the start date is in the target month
      const isAnniversaryMonth = startDate.getMonth() === targetMonthIndex;
      chargesInMonth = isAnniversaryMonth;
    }
  }

  return chargesInMonth;
}

export function calculateMonthlySpend(
  subscriptions: Subscription[],
  targetMonthIndex: number,
  targetYear: number,
): number {
  let total = 0;
  for (const subscription of subscriptions) {
    if (doesSubscriptionChargeInMonth(subscription, targetMonthIndex, targetYear)) {
      total += subscription.amountCents;
    }
  }
  return total;
}

export function calculateYearlySpend(subscriptions: Subscription[]): number {
  let yearlyTotal = 0;
  for (const subscription of subscriptions) {
    if (subscription.occurrence === "monthly") {
      yearlyTotal += subscription.amountCents * 12;
    } else {
      yearlyTotal += subscription.amountCents;
    }
  }
  return yearlyTotal;
}
