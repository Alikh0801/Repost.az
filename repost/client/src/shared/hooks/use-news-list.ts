import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { fetchRecentNews } from "../api/articles";
import { pickListItem } from "../lib/pick-locale";
import type { CatalogId } from "../types/catalog";
import type { CategoryNewsItem } from "../types/category-news-item";
import { useApiResource } from "./use-api-resource";

/** Səhifələmə olmadan qısa siyahı: son xəbərlər və ya bir rubrikanın son xəbərləri. */
export function useNewsList(
  limit: number,
  category?: CatalogId,
  enabled = true,
) {
  const { locale } = useI18n();
  const { data, loading, error } = useApiResource(
    enabled ? JSON.stringify([limit, category ?? null]) : null,
    () => fetchRecentNews(limit, category),
  );

  const articles = useMemo<CategoryNewsItem[]>(
    () => (data?.items ?? []).map((item) => pickListItem(item, locale)),
    [data, locale],
  );

  return { articles, loading, error };
}
