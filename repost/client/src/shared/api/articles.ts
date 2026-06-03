import type { CatalogId } from "../types/catalog";
import type { BilingualArticleDto, BilingualListItemDto } from "../types/bilingual";
import { apiGet, apiPost } from "./client";

type ArticlesPageDto = {
  items: BilingualListItemDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function fetchFeaturedNews() {
  return apiGet<BilingualListItemDto[]>("/articles/featured");
}

export function fetchFeaturedNewsByCategory(category?: CatalogId) {
  if (!category) return fetchFeaturedNews();
  const params = new URLSearchParams({ category });
  return apiGet<BilingualListItemDto[]>(`/articles/featured?${params}`);
}

export function fetchRecentNews(
  limit = 24,
  category?: CatalogId,
  page = 1,
) {
  const params = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });
  if (category) params.set("category", category);
  return apiGet<ArticlesPageDto>(`/articles?${params}`);
}

export function searchArticles(q: string, page = 1, limit = 24) {
  const params = new URLSearchParams({
    q,
    page: String(page),
    limit: String(limit),
  });
  return apiGet<ArticlesPageDto & { query: string }>(
    `/articles/search?${params}`,
  );
}

export function fetchCategoryNews(category: CatalogId, limit = 50) {
  return fetchRecentNews(limit, category);
}

export function fetchArticleBySlug(slug: string) {
  const encoded = encodeURIComponent(slug);
  return apiGet<BilingualArticleDto>(`/articles/${encoded}`);
}

export function fetchRelatedArticles(slug: string) {
  const encoded = encodeURIComponent(slug);
  return apiGet<BilingualListItemDto[]>(`/articles/${encoded}/related`);
}

export function incrementArticleViews(slug: string) {
  apiPost(`/articles/${encodeURIComponent(slug)}/views`);
}
