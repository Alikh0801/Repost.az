import { Navigate, useParams } from "react-router-dom";
import { categoryHomePath } from "../../app/context/use-catalog";
import { mapLegacyWordPressCategoryId } from "../../shared/lib/legacy-category-map";
import { HOME_VIEW_ID } from "../../shared/types/catalog";

/** Köhnə `/category/:id` və `/category/:id/pg/:page` URL-ləri */
export function LegacyCategoryRedirect() {
  const { legacyId } = useParams<{ legacyId: string }>();
  const category = mapLegacyWordPressCategoryId(legacyId);
  return <Navigate to={categoryHomePath(category ?? HOME_VIEW_ID)} replace />;
}
