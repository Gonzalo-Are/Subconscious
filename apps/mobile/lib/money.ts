export function formatAmountCents(amountCents: number): string {
  const dollars = (amountCents / 100).toFixed(2);
  return `$${dollars}`;
}
