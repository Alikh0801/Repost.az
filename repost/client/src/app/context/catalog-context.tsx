import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useI18n } from "../../i18n";
import { fetchPublicCategories } from "../../shared/api/categories";
import {
  FALLBACK_CATALOG,
  HOME_VIEW_ID,
  categoryLabelForLocale,
  type CatalogId,
  type NavViewId,
} from "../../shared/types/catalog";
import {
  CATEGORY_QUERY_PARAM,
  CatalogContext,
  categoryHomePath,
} from "./use-catalog";

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [catalog, setCatalog] = useState(FALLBACK_CATALOG);

  // Seçilmiş rubrika URL-dədir: linklə paylaşıla bilir, geri düyməsi və yeniləmə onu saxlayır
  const activeView: NavViewId =
    searchParams.get(CATEGORY_QUERY_PARAM) || HOME_VIEW_ID;

  const setActiveView = useCallback(
    (view: NavViewId) => navigate(categoryHomePath(view)),
    [navigate],
  );

  useEffect(() => {
    let cancelled = false;
    fetchPublicCategories()
      .then((rows) => {
        if (cancelled || rows.length === 0) return;
        setCatalog(
          rows.map((row) => ({
            id: row.slug,
            labelAz: row.labelAz,
            labelRu: row.labelRu,
          })),
        );
      })
      .catch(() => {
        /* fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      activeView,
      setActiveView,
      catalog,
      categoryLabel: (slug: CatalogId) =>
        categoryLabelForLocale(catalog, slug, locale),
    }),
    [activeView, setActiveView, catalog, locale],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}
