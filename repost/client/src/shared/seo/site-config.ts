/** Saytın ictimai URL-i (sonunda / olmadan). VITE_SITE_URL təyin olunmayıbsa, saytın açıldığı ünvan. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? window.location.origin
).replace(/\/$/, "");

export const SITE_NAME = "Repost.az";

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
