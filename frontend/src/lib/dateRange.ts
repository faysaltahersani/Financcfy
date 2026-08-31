export type DateRange = { from: string | null; to: string | null };

/** Parses a dd/MM/yyyy string (the format used throughout this app) to a comparable time. */
export function parseDMY(value: string): number | null {
  const parts = value.split("/");
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day).getTime();
}

/** dd/MM/yyyy -> yyyy-MM-dd, for native `<input type="date">`. */
export function toInputDate(value?: string): string {
  const match = value ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value) : null;
  if (!match) return "";
  const [, d, m, y] = match;
  return `${y}-${m}-${d}`;
}

/** yyyy-MM-dd (from a native date input) -> dd/MM/yyyy. */
export function fromInputDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "";
  const [, y, m, d] = match;
  return `${d}/${m}/${y}`;
}

/** Whether a dd/MM/yyyy date string falls inside a (possibly open-ended) DateRange. */
export function withinDateRange(dateStr: string, range: DateRange): boolean {
  if (!range.from && !range.to) return true;
  const iso = toInputDate(dateStr);
  if (!iso) return true;
  if (range.from && iso < range.from) return false;
  if (range.to && iso > range.to) return false;
  return true;
}

export const DATE_PRESETS: [label: string, key: string][] = [
  ["All time", "all"],
  ["Today", "today"],
  ["This week", "this-week"],
  ["This month", "this-month"],
  ["This year", "this-year"],
];

/** Computes an ISO from/to range for a preset key. Reads the current date,
 * so only ever call this from an event handler -- never during render. */
export function computeDatePresetRange(key: string): DateRange {
  const toISO = (d: Date) => d.toISOString().slice(0, 10);
  const startOfDay = (d: Date) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  };
  const now = new Date();
  switch (key) {
    case "today": {
      const s = startOfDay(now);
      return { from: toISO(s), to: toISO(s) };
    }
    case "this-week": {
      const s = startOfDay(now);
      s.setDate(s.getDate() - s.getDay());
      return { from: toISO(s), to: toISO(now) };
    }
    case "this-month": {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: toISO(s), to: toISO(now) };
    }
    case "this-year": {
      const s = new Date(now.getFullYear(), 0, 1);
      return { from: toISO(s), to: toISO(now) };
    }
    default:
      return { from: null, to: null };
  }
}
