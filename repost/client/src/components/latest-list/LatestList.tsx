import { Link } from "react-router-dom";
import { useI18n } from "../../i18n";
import { useNow } from "../../shared/hooks/use-now";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsDay, formatNewsTime } from "../../shared/lib/format-news-published";
import type { CategoryNewsItem } from "../../shared/types/category-news-item";
import "./latest-list.css";

type LatestListProps = {
  articles: CategoryNewsItem[];
};

type DayGroup = { day: string; items: CategoryNewsItem[] };

/** Son xəbərlər: günlərə bölünmüş, saatı ilə. */
export function LatestList({ articles }: LatestListProps) {
  const { locale, t } = useI18n();
  const now = useNow();

  if (articles.length === 0) return null;

  const groups: DayGroup[] = [];
  for (const article of articles) {
    const day = formatNewsDay(article.publishedAt, locale, t("news.today"), now);
    const last = groups[groups.length - 1];
    if (last?.day === day) last.items.push(article);
    else groups.push({ day, items: [article] });
  }

  return (
    <section className="latest-list" aria-labelledby="latest-list-heading">
      <h2 id="latest-list-heading" className="section-heading">
        {t("news.latestTitle")}
      </h2>
      {groups.map(({ day, items }) => (
        <div key={day}>
          <h3 className="latest-list__day">{day}</h3>
          <ul className="latest-list__items">
            {items.map((article) => (
              <li key={article.id} className="latest-list__item">
                <time className="latest-list__time" dateTime={article.publishedAt}>
                  {formatNewsTime(article.publishedAt)}
                </time>
                <Link className="text-link" to={articlePath(article)}>
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link className="latest-list__more" to="/latest">
        {t("news.allTitle")}
      </Link>
    </section>
  );
}
