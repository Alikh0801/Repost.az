import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { searchArticles } from "../api/articles";
import { pickListItem } from "../lib/pick-locale";
import type { CategoryNewsItem } from "../types/category-news-item";
import { useApiResource } from "./use-api-resource";

export const SEARCH_PAGE_SIZE = 24;

export function useArticleSearch(query: string, page: number) {
  const { locale } = useI18n();
  const trimmed = query.trim();
  const isQueryValid = trimmed.length >= 2;

  const { data, loading, error } = useApiResource(
    isQueryValid ? JSON.stringify([trimmed, page]) : null,
    () => searchArticles(trimmed, page, SEARCH_PAGE_SIZE),
  );

  const articles = useMemo<CategoryNewsItem[]>(
    () => (data?.items ?? []).map((item) => pickListItem(item, locale)),
    [data, locale],
  );

  return {
    articles,
    loading,
    error,
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 1,
    isQueryValid,
  };
}
