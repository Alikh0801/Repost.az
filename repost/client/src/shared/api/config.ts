/** Production: API birbaşa Render-də (Vercel proxy-si trafik limitini yeyirdi). Lokal: localhost API. */
export const API_BASE =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD
    ? "https://repost-api-cv3y.onrender.com/api/v1"
    : "http://localhost:3000/api/v1");
