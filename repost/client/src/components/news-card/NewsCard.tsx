import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import type { CategoryNewsItem } from "../../shared/types/category-news-item";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsPublished } from "../../shared/lib/format-news-published";
import "./news-card.css";

type NewsCardProps = {
  article: CategoryNewsItem;
  now: Date;
  /** Rubrika səhifəsində hər kartda eyni ad təkrarlanmasın. */
  showCategory?: boolean;
};

export function NewsCard({
  article,
  now,
  showCategory = true,
}: NewsCardProps) {
  const { locale, t } = useI18n();

  const { categoryLabel } = useCatalog();

  const categoryLabelText = useMemo(
    () => categoryLabel(article.category),
    [article.category, categoryLabel],
  );

  const publishedLabel = useMemo(
    () => formatNewsPublished(article.publishedAt, locale, t("news.today"), now),
    [article.publishedAt, locale, now, t],
  );

  const detailPath = articlePath(article);

  return (
    <article className="news-card">
      <Link
        className="news-card__media"
        to={detailPath}
        tabIndex={-1}
        aria-hidden
      >
        {showCategory && categoryLabelText ? (
          <span className="news-card__category-badge">{categoryLabelText}</span>
        ) : null}
        <img
          className="news-card__image"
          src={article.imageUrl}
          alt={article.imageAlt}
          loading="lazy"
          decoding="async"
        />
      </Link>
      <div className="news-card__body">
        <p className="news-card__meta">
          <time
            className="news-card__date"
            dateTime={article.publishedAt}
          >
            {publishedLabel}
          </time>
        </p>
        <h3 className="news-card__title">
          <Link
            className="news-card__title-link"
            to={detailPath}
            title={article.title}
          >
            {article.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}
