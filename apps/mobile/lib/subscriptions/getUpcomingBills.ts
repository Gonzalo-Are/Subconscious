import type { Subscription } from "@/types/subscription";
import { getNextChargeDate } from "./getNextChargeDate";

export interface UpcomingBill extends Subscription {
  nextChargeDate: Date;
}

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

export function getUpcomingBills(subscriptions: Subscription[], daysAhead = 7): UpcomingBill[] {
  const today = new Date();
  const cutoffDate = new Date(today.getTime() + daysAhead * MILLISECONDS_PER_DAY);

  const upcomingBills: UpcomingBill[] = [];

  for (const subscription of subscriptions) {
    const nextChargeDate = getNextChargeDate(subscription.firstChargeDate, subscription.occurrence);
    const isWithinWindow = nextChargeDate <= cutoffDate;

    if (isWithinWindow) {
      upcomingBills.push({
        ...subscription,
        nextChargeDate,
      });
    }
  }

  upcomingBills.sort((a, b) => a.nextChargeDate.getTime() - b.nextChargeDate.getTime());

  return upcomingBills;
}
