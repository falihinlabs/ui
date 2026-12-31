/** Dates are `YYYY-MM-DD` texts, as in `<input type="date">`, and are counted in UTC so that no time zone can shift a day. */
const DAY = 86_400_000;
const FORMAT = /^(\d{4})-(\d{2})-(\d{2})$/;

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toText = (time: number) => new Date(time).toISOString().slice(0, 10);

/** A real day between the years 1000 and 9999. */
export const isDate = (date: string) => FORMAT.test(date) && date >= "1000-01-01" && !Number.isNaN(toTime(date)) && toText(toTime(date)) === date;

/** Today where the user is. */
export function today(now = new Date()) {
  return toText(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export const addDays = (date: string, days: number) => toText(toTime(date) + days * DAY);

/** The same day in another month, or the last day of that month when it is shorter. */
export function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return toText(Date.UTC(year, month - 1 + months, Math.min(day, lastDay)));
}

export const weekday = (date: string) => new Date(toTime(date)).getUTCDay();

/** The weeks that cover the month of `date`. `firstDay`: 0 is Sunday, 1 is Monday. */
export function weeksOf(date: string, firstDay: number): string[][] {
  const month = date.slice(0, 7);
  const first = `${month}-01`;
  let day = addDays(first, -((weekday(first) - firstDay + 7) % 7));
  const weeks: string[][] = [];
  do {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)));
    day = addDays(day, 7);
  } while (day.startsWith(month));
  return weeks;
}

export const clampDate = (date: string, min?: string, max?: string) => (min && date < min ? min : max && date > max ? max : date);

export const formatDate = (date: string, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(toTime(date));

/** `Mar 8 – 26, 2027`. Node.js and browsers put different spaces around the dash, which would break hydration. */
export const formatDateRange = (from: string, to: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).formatRange(toTime(from), toTime(to)).replace(/\s+/g, " ");
