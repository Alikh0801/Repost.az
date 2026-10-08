import { createContext, useContext } from "react";
import {
  HOME_VIEW_ID,
  type CatalogId,
  type NavViewId,
} from "../../shared/types/catalog";

export const CATEGORY_QUERY_PARAM = "category";

export function categoryHomePath(view: NavViewId): string {
  return view === HOME_VIEW_ID
    ? "/"
    : `/?${CATEGORY_QUERY_PARAM}=${encodeURIComponent(view)}`;
}

export type CatalogContextValue = {
  activeView: NavViewId;
  setActiveView: (id: NavViewId) => void;
  catalog: readonly { id: CatalogId; labelAz: string; labelRu: string }[];
  categoryLabel: (slug: CatalogId) => string;
};

export const CatalogContext = createContext<CatalogContextValue | null>(null);

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within CatalogProvider");
  }
  return ctx;
}
