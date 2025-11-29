import type { Subscription } from "@/types/subscription";
import { getNextChargeDate } from "./getNextChargeDate";

export interface UpcomingBill extends Subscription {
  nextChargeDate: Date;
}

export function getUpcomingBills(subscriptions: Subscription[]): UpcomingBill[] {
  return subscriptions
    .filter((sub) => sub.firstChargeDate && sub.occurrence)
    .map((sub) => ({
      ...sub,
      nextChargeDate: getNextChargeDate(sub.firstChargeDate, sub.occurrence),
    }))
    .sort((a, b) => a.nextChargeDate.getTime() - b.nextChargeDate.getTime())
    .slice(0, 3);
}
