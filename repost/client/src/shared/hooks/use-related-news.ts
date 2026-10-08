import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { fetchRelatedArticles } from "../api/articles";
import { pickListItem } from "../lib/pick-locale";
import type { CategoryNewsItem } from "../types/category-news-item";
import { useApiResource } from "./use-api-resource";

export function useRelatedNews(slug: string | undefined, limit = 6) {
  const { locale } = useI18n();
  const decoded = slug ? decodeURIComponent(slug) : null;

  const { data, loading, error } = useApiResource(decoded, () =>
    fetchRelatedArticles(decoded!),
  );

  const articles = useMemo<CategoryNewsItem[]>(
    () => (data ?? []).slice(0, limit).map((item) => pickListItem(item, locale)),
    [data, limit, locale],
  );

  return { articles, loading, error };
}
