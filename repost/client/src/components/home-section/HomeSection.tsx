import { Link } from "react-router-dom";
import { categoryHomePath, useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import { useNewsList } from "../../shared/hooks/use-news-list";
import { useNow } from "../../shared/hooks/use-now";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsPublished } from "../../shared/lib/format-news-published";
import type { CatalogId } from "../../shared/types/catalog";
import "./home-section.css";

const VISIBLE_COUNT = 3;

type HomeSectionProps = {
  category: CatalogId;
  /** Səhifənin yuxarısında artıq göstərilən xəbərlər: burada təkrarlanmasın. */
  shownIds: ReadonlySet<string>;
  /** Yuxarıda göstərilə biləcək maksimum xəbər sayı. */
  shownMax: number;
};

/** Rubrika bloku: birinci xəbər şəkilli, qalanları başlıqla. */
export function HomeSection({ category, shownIds, shownMax }: HomeSectionProps) {
  const { locale, t } = useI18n();
  const { categoryLabel } = useCatalog();
  const now = useNow();
  const { articles } = useNewsList(VISIBLE_COUNT + shownMax, category);

  const [first, ...rest] = articles
    .filter((article) => !shownIds.has(article.id))
    .slice(0, VISIBLE_COUNT);
  if (!first) return null;

  const headingId = `home-section-${category}`;

  return (
    <section className="home-section" aria-labelledby={headingId}>
      <div className="section-heading">
        <h2 id={headingId} className="home-section__heading">
          {categoryLabel(category)}
        </h2>
        <Link
          className="home-section__all"
          to={categoryHomePath(category)}
          aria-label={`${categoryLabel(category)}: ${t("news.sectionAll")}`}
        >
          {t("news.sectionAll")}
        </Link>
      </div>
      <Link
        className="home-section__media"
        to={articlePath(first)}
        tabIndex={-1}
        aria-hidden
      >
        <img
          className="home-section__image"
          src={first.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </Link>
      <h3 className="home-section__title">
        <Link className="text-link" to={articlePath(first)}>
          {first.title}
        </Link>
      </h3>
      <time className="home-section__date" dateTime={first.publishedAt}>
        {formatNewsPublished(first.publishedAt, locale, t("news.today"), now)}
      </time>
      {rest.length > 0 ? (
        <ul className="home-section__list">
          {rest.map((article) => (
            <li key={article.id}>
              <Link className="text-link" to={articlePath(article)}>
                {article.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
