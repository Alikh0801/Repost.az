import type { AppLocale } from "../../i18n/types";

export function formatViewCount(count: number, locale: AppLocale): string {
  const localeTag = locale === "ru" ? "ru-RU" : "az-Latn-AZ";
  return new Intl.NumberFormat(localeTag).format(count);
}
