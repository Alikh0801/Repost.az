const BAKU_TZ = "Asia/Baku";

/** UTC ISO → `datetime-local` (Bakı vaxtı). */
export function utcIsoToBakuDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: BAKU_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Bakı vaxtı ilə 1 saat sonrası (default planlaşdırma). */
export function defaultScheduledBakuLocal(): string {
  return utcIsoToBakuDatetimeLocal(
    new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  );
}

/** Admin göstərişi üçün format. */
export function formatBakuScheduleLabel(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("az-Latn-AZ", {
    timeZone: BAKU_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}
