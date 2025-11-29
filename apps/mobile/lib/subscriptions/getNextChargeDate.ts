import type { Subscription } from "@/types/subscription";

type OccurrenceInput = Subscription["occurrence"] | "";

// calculates the next charge date based on the original first charge date
// and the subscription occurrence. if the first charge date is in the past,
// the date is advanced by one occurrence period until it is on or after today.
//
// if `occurrence` is an empty string, it defaults to "monthly" for robustness.
export function getNextChargeDate(firstChargeDate: string, occurrence: OccurrenceInput): Date {
  const todayAtMidnight = new Date();
  todayAtMidnight.setHours(0, 0, 0, 0);

  const [year, month, day] = firstChargeDate.split("-").map(Number);
  const nextChargeDateCandidate = new Date(year, month - 1, day);
  nextChargeDateCandidate.setHours(0, 0, 0, 0);

  const normalizedOccurrence: Subscription["occurrence"] = (
    occurrence || "monthly"
  ).toLowerCase() as Subscription["occurrence"];

  function advanceToNextPeriod(dateToAdvance: Date): void {
    if (normalizedOccurrence === "weekly") {
      dateToAdvance.setDate(dateToAdvance.getDate() + 7);
    } else if (normalizedOccurrence === "yearly") {
      dateToAdvance.setFullYear(dateToAdvance.getFullYear() + 1);
    } else {
      dateToAdvance.setMonth(dateToAdvance.getMonth() + 1);
    }
  }

  while (nextChargeDateCandidate.getTime() < todayAtMidnight.getTime()) {
    advanceToNextPeriod(nextChargeDateCandidate);
  }

  return nextChargeDateCandidate;
}
