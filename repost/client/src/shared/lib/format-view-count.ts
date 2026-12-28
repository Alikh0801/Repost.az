// Minliklər boşluqla ayrılır (45 000). Brauzerlər "az" üçün "45,000" verir, bu isə kəsr ədəd kimi oxunur.
const numberFormat = new Intl.NumberFormat("ru-RU");

/** Say yoxdursa (yüklənir və ya API cavab vermir) boş sətir: komponent sayğacı göstərmir. */
export function formatViewCount(count: number | undefined): string {
  if (typeof count !== "number" || !Number.isFinite(count)) return "";
  return numberFormat.format(count);
}
