/**
 * Saytın ictimai URL-i (sonunda / olmadan). Production-da həmişə əsas domen: sayt vercel.app
 * ünvanından açılsa belə canonical və paylaşım linkləri repost.az-ı göstərir.
 */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ??
  (import.meta.env.PROD ? "https://repost.az" : window.location.origin)
).replace(/\/$/, "");

export const SITE_NAME = "Repost.az";

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
