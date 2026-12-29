import type { AppLocale } from "../../i18n/types";

const AZ_MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avqust",
  "sentyabr",
  "oktyabr",
  "noyabr",
  "dekabr",
] as const;

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatPastDateAz(date: Date): string {
  return `${date.getDate()} ${AZ_MONTHS[date.getMonth()]}`;
}

function formatPastDateRu(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
  }).format(date);
}

/** "17:04" */
export function formatNewsTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** "Bu gün" və ya "25 dekabr" */
export function formatNewsDay(
  iso: string,
  locale: AppLocale,
  todayLabel: string,
  now: Date = new Date(),
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  if (isSameCalendarDay(date, now)) return todayLabel;
  return locale === "az" ? formatPastDateAz(date) : formatPastDateRu(date);
}

/** "Bu gün, 17:04" və ya "25 dekabr, 17:04" */
export function formatNewsPublished(
  iso: string,
  locale: AppLocale,
  todayLabel: string,
  now: Date = new Date(),
): string {
  const time = formatNewsTime(iso);
  if (!time) return iso;
  return `${formatNewsDay(iso, locale, todayLabel, now)}, ${time}`;
}
