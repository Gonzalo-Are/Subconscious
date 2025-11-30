import type { Subscription } from "@/types/subscription";
import { getNextChargeDate } from "./getNextChargeDate";

export interface UpcomingBill extends Subscription {
  nextChargeDate: Date;
}

// produces the next three upcoming bills from a list of subscriptions,
// sorted by soonest `nextchargedate` first.
export function getUpcomingBills(subscriptions: Subscription[]): UpcomingBill[] {
  return subscriptions
    .map((subscription) => ({
      ...subscription,
      nextChargeDate: getNextChargeDate(subscription.firstChargeDate, subscription.occurrence),
    }))
    .sort((a, b) => a.nextChargeDate.getTime() - b.nextChargeDate.getTime())
    .slice(0, 3);
}
