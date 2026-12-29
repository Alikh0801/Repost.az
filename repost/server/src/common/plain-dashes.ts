const SPACE = "(?:\\s|&nbsp;)";
// Boşluq ardıcıllığının yalnız əvvəlindən axtar: uzun boşluqlarda yavaşlamasın
const SPACE_RUN_START = "(?<!\\s|&nbsp;)";
const LONG_DASH = new RegExp(
  `${SPACE_RUN_START}${SPACE}*(?:[—―]|&(?:mdash|#8212|#x2014);)+${SPACE}*`,
  "gi",
);
const EN_DASH = "(?:–|&(?:ndash|#8211|#x2013);)";
const SPACED_EN_DASH = new RegExp(
  `${SPACE_RUN_START}${SPACE}+${EN_DASH}${SPACE}*|${EN_DASH}${SPACE}+`,
  "gi",
);
const TIGHT_EN_DASH = new RegExp(`${EN_DASH}|‒`, "gi");

/**
 * Uzun tirələri adi " - " ilə əvəz edir.
 * Sözlərə bitişik qısa tire ("2–1", "Horadiz–Cəbrayıl") sadəcə "-" olur.
 */
export function plainDashes(text: string): string {
  return text
    .replace(LONG_DASH, " - ")
    .replace(SPACED_EN_DASH, " - ")
    .replace(TIGHT_EN_DASH, "-");
}

/** HTML üçün: yalnız mətn dəyişir, teqlər və atributlar (linklər, şəkil ünvanları) yox. */
export function plainDashesInHtml(html: string): string {
  return html.replace(/<[^>]*>|[^<]+/g, (part) =>
    part.startsWith("<") ? part : plainDashes(part),
  );
}
