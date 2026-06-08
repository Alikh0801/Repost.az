const BAKU_OFFSET = "+04:00";
const DATETIME_LOCAL_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Admin `datetime-local` dəyərini (Bakı vaxtı) UTC `Date`-ə çevirir. */
export function parseBakuDatetimeLocal(local: string): Date | null {
  const trimmed = local.trim();
  if (!DATETIME_LOCAL_RE.test(trimmed)) return null;
  const parsed = new Date(`${trimmed}:00${BAKU_OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isValidBakuDatetimeLocal(local: string): boolean {
  return parseBakuDatetimeLocal(local) !== null;
}
