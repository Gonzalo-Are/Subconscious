export function getNextChargeDate(firstChargeDate: string, occurrence: string): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = firstChargeDate.split("-").map(Number);
  const candidate = new Date(year, month - 1, day);
  candidate.setHours(0, 0, 0, 0);

  const period = (d: Date) => {
    const occ = (occurrence || "monthly").toLowerCase();
    if (occ === "weekly") {
      d.setDate(d.getDate() + 7);
    } else if (occ === "yearly") {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
  };

  while (candidate.getTime() < today.getTime()) {
    period(candidate);
  }

  return candidate;
}
