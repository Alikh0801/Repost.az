import type { AppLocale } from "../../i18n/types";

/** Say yoxdursa (məs. köhnə API cavabı) boş sətir: komponent sayğacı göstərmir. */
export function formatViewCount(
  count: number | undefined,
  locale: AppLocale,
): string {
  if (typeof count !== "number" || !Number.isFinite(count)) return "";
  const localeTag = locale === "ru" ? "ru-RU" : "az-Latn-AZ";
  return new Intl.NumberFormat(localeTag).format(count);
}
