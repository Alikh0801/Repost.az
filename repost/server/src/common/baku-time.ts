const BAKU_OFFSET = "+04:00";
// Azərbaycan 2016-dan yay vaxtına keçmir: sabit UTC+4
const BAKU_OFFSET_MS = 4 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATETIME_LOCAL_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Admin `datetime-local` dəyərini (Bakı vaxtı) UTC `Date`-ə çevirir. */
export function parseBakuDatetimeLocal(local: string): Date | null {
  const trimmed = local.trim();
  if (!DATETIME_LOCAL_RE.test(trimmed)) return null;
  const parsed = new Date(`${trimmed}:00${BAKU_OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Bakı təqvim günü, UTC gecəyarısı kimi (`@db.Date` sütunları üçün). */
export function bakuCalendarDay(at: Date = new Date()): Date {
  const shifted = new Date(at.getTime() + BAKU_OFFSET_MS);
  return new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate(),
    ),
  );
}

export function addCalendarDays(day: Date, days: number): Date {
  return new Date(day.getTime() + days * DAY_MS);
}

/** Bakı təqvim gününün başladığı real an (Bakı 00:00 = UTC 20:00, əvvəlki gün). */
export function bakuDayStartInstant(day: Date): Date {
  return new Date(day.getTime() - BAKU_OFFSET_MS);
}
