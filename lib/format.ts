const formatter = new Intl.NumberFormat("en-IN");

export function formatAmount(amount: number): string {
  return formatter.format(amount);
}

export function thousandsToAmount(thousands: number): number {
  return thousands * 1000;
}

export function amountToThousands(amount: number): number {
  return amount / 1000;
}
