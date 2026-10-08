import { useMemo, useState } from "react";
import { useI18n } from "../../i18n";
import { fetchRecentNews } from "../api/articles";
import { pickListItem } from "../lib/pick-locale";
import { HOME_VIEW_ID, type NavViewId } from "../types/catalog";
import type { CategoryNewsItem } from "../types/category-news-item";
import { useApiResource } from "./use-api-resource";

export const NEWS_FEED_PAGE_SIZE = 24;

export function useNewsFeed(view: NavViewId) {
  const { locale } = useI18n();
  // Səhifə nömrəsi rubrikaya bağlıdır: rubrika dəyişəndə avtomatik 1-ə qayıdır
  const [pageState, setPageState] = useState({ view, page: 1 });
  const page = pageState.view === view ? pageState.page : 1;

  const { data, loading, error } = useApiResource(
    JSON.stringify([view, page]),
    () =>
      fetchRecentNews(
        NEWS_FEED_PAGE_SIZE,
        view === HOME_VIEW_ID ? undefined : view,
        page,
      ),
  );

  const articles = useMemo<CategoryNewsItem[]>(
    () => (data?.items ?? []).map((item) => pickListItem(item, locale)),
    [data, locale],
  );

  const setPage = (next: number) => setPageState({ view, page: next });

  return {
    articles,
    loading,
    error,
    page,
    totalPages: data?.totalPages ?? 1,
    total: data?.total ?? 0,
    setPage,
  };
}
