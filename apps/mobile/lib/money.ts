// formats an amount expressed in cents into a dollar string with two decimals.
// example: 199 -> "$1.99"
export function formatAmountCents(amountCents: number): string {
  const amountDollarsString = (amountCents / 100).toFixed(2);
  return `$${amountDollarsString}`;
}
