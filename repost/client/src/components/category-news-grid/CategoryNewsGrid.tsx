import { useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import { useNewsFeed } from "../../shared/hooks/use-news-feed";
import { HOME_VIEW_ID } from "../../shared/types/catalog";
import { NewsFeedGrid } from "./NewsFeedGrid";

/** Rubrika səhifəsi; rubrika seçilməyibsə bütün xəbərlər. */
export function CategoryNewsGrid() {
  const { t } = useI18n();
  const { activeView, categoryLabel } = useCatalog();
  const feed = useNewsFeed(activeView);
  const isAll = activeView === HOME_VIEW_ID;

  return (
    <NewsFeedGrid
      feed={feed}
      title={isAll ? t("news.allTitle") : categoryLabel(activeView)}
      emptyText={isAll ? t("common.emptyHome") : t("common.emptyCategory")}
      showCategory={isAll}
    />
  );
}
