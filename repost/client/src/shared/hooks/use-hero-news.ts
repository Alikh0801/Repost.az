import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { fetchFeaturedNewsByCategory } from "../api/articles";
import { pickFeaturedItem } from "../lib/pick-locale";
import { HOME_VIEW_ID, type NavViewId } from "../types/catalog";
import type { FeaturedNewsItem } from "../types/featured-news-item";
import { useApiResource } from "./use-api-resource";

/** Hero: yalnız admin “Hero” (isFeatured). Ana səhifə: bütün rubrikalar; rubrika tabı: həmin category. */
export function useHeroNews(view: NavViewId) {
  const { locale } = useI18n();
  const { data, loading, error } = useApiResource(view, () =>
    fetchFeaturedNewsByCategory(view === HOME_VIEW_ID ? undefined : view),
  );

  const items = useMemo<FeaturedNewsItem[]>(
    () => (data ?? []).map((item) => pickFeaturedItem(item, locale)),
    [data, locale],
  );

  return { items, loading, error };
}
