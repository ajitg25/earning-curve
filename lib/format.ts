const formatter = new Intl.NumberFormat("en-IN");

export function formatAmount(amount: number): string {
  return formatter.format(amount);
}
