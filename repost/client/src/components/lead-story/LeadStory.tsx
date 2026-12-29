import { Link } from "react-router-dom";
import { categoryHomePath, useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import { useNow } from "../../shared/hooks/use-now";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsPublished } from "../../shared/lib/format-news-published";
import type { CategoryNewsItem } from "../../shared/types/category-news-item";
import "./lead-story.css";

type LeadStoryProps = {
  article: CategoryNewsItem;
};

/** Ana səhifənin əsas xəbəri. */
export function LeadStory({ article }: LeadStoryProps) {
  const { locale, t } = useI18n();
  const { categoryLabel } = useCatalog();
  const now = useNow();
  const path = articlePath(article);

  return (
    <article className="lead-story">
      <Link className="lead-story__media" to={path} tabIndex={-1} aria-hidden>
        <img
          className="lead-story__image"
          src={article.imageUrl}
          alt=""
          fetchPriority="high"
        />
      </Link>
      <div className="lead-story__body">
        <p className="lead-story__meta">
          <Link
            className="lead-story__category"
            to={categoryHomePath(article.category)}
          >
            {categoryLabel(article.category)}
          </Link>
          <time dateTime={article.publishedAt}>
            {formatNewsPublished(article.publishedAt, locale, t("news.today"), now)}
          </time>
        </p>
        <h2 className="lead-story__title">
          <Link className="text-link" to={path}>
            {article.title}
          </Link>
        </h2>
        {article.summary ? (
          <p className="lead-story__summary">{article.summary}</p>
        ) : null}
      </div>
    </article>
  );
}
