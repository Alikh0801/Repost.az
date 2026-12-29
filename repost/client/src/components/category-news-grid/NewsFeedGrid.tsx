import { useEffect, useRef } from "react";
import { useI18n } from "../../i18n";
import type { useNewsFeed } from "../../shared/hooks/use-news-feed";
import { useNow } from "../../shared/hooks/use-now";
import { NewsCard } from "../news-card/NewsCard";
import "./category-news-grid.css";

type NewsFeedGridProps = {
  feed: ReturnType<typeof useNewsFeed>;
  title: string;
  emptyText: string;
  /** Səhifənin əsas başlığıdırsa h1, digər blokların yanında h2. */
  heading?: "h1" | "h2";
  showCategory?: boolean;
};

/** Şəkilli xəbər kartları, səhifələrlə. */
export function NewsFeedGrid({
  feed,
  title,
  emptyText,
  heading: Heading = "h1",
  showCategory = true,
}: NewsFeedGridProps) {
  const { t } = useI18n();
  const now = useNow();
  const sectionRef = useRef<HTMLElement>(null);
  const { articles, loading, error, page, totalPages, setPage } = feed;

  // Səhifə dəyişəndə siyahının başına qayıt — kartlar gələndən sonra:
  // yüklənərkən səhifə qısalır və brauzer lazım olan yerə sürüşə bilmir
  const shownPageRef = useRef(page);
  useEffect(() => {
    if (loading || shownPageRef.current === page) return;
    shownPageRef.current = page;
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page, loading]);

  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  return (
    <section
      ref={sectionRef}
      className="category-news-grid"
      data-loading={loading}
      aria-labelledby="category-news-grid-heading"
    >
      <Heading id="category-news-grid-heading" className="section-heading">
        {title}
      </Heading>

      {loading ? (
        <p className="category-news-grid__status">{t("common.loading")}</p>
      ) : null}

      {error ? (
        <p className="category-news-grid__status category-news-grid__status--error">
          {t("common.error")}
        </p>
      ) : null}

      {!loading && !error && articles.length === 0 ? (
        <p className="category-news-grid__status">{emptyText}</p>
      ) : null}

      {!loading && articles.length > 0 ? (
        <ul className="category-news-grid__list">
          {articles.map((article) => (
            <li key={article.id} className="category-news-grid__item">
              <NewsCard
                article={article}
                now={now}
                showCategory={showCategory}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {!loading && !error && totalPages > 1 ? (
        <nav
          className="category-news-grid__pagination"
          aria-label={t("news.paginationAria")}
        >
          <button
            type="button"
            className="category-news-grid__page-btn"
            disabled={!canGoPrev}
            onClick={() => setPage(page - 1)}
          >
            ← {t("news.paginationPrev")}
          </button>
          <span className="category-news-grid__page-status">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            className="category-news-grid__page-btn"
            disabled={!canGoNext}
            onClick={() => setPage(page + 1)}
          >
            {t("news.paginationNext")} →
          </button>
        </nav>
      ) : null}
    </section>
  );
}
