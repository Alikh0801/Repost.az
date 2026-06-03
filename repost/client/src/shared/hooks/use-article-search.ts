import { useEffect, useMemo, useState } from "react";
import { useI18n } from "../../i18n";
import { searchArticles } from "../api/articles";
import { pickListItem } from "../lib/pick-locale";
import type { BilingualListItemDto } from "../types/bilingual";
import type { CategoryNewsItem } from "../types/category-news-item";

export const SEARCH_PAGE_SIZE = 24;

export function useArticleSearch(query: string, page: number) {
  const { locale } = useI18n();
  const [raw, setRaw] = useState<BilingualListItemDto[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) {
      setRaw([]);
      setTotalPages(1);
      setTotal(0);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    searchArticles(trimmed, page, SEARCH_PAGE_SIZE)
      .then((result) => {
        if (!cancelled) {
          setRaw(result.items);
          setTotalPages(result.totalPages);
          setTotal(result.total);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRaw([]);
          setTotalPages(1);
          setTotal(0);
          setError(err instanceof Error ? err.message : "Xəta");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [trimmed, page]);

  const articles = useMemo<CategoryNewsItem[]>(
    () => raw.map((item) => pickListItem(item, locale)),
    [raw, locale],
  );

  return {
    articles,
    loading,
    error,
    total,
    totalPages,
    isQueryValid: trimmed.length >= 2,
  };
}
