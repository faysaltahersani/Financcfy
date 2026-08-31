/** Parses a formatted "BDT 1,234.56" / "-BDT 1,234.56" string back to a number. */
export function parseMoney(value: string): number {
  const n = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatMoney(value: number): string {
  return `BDT ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
