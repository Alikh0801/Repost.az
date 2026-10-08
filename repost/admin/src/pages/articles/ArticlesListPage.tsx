import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { deleteArticle, fetchArticles, searchArticles } from "../../api/articles";
import { ApiError } from "../../api/client";
import { categoryLabel, useCategories } from "../../hooks/use-categories";
import { formatBakuScheduleLabel } from "../../lib/baku-time";
import type { AdminArticle, AdminArticleSort } from "../../types/article";
import { ViewsCell } from "./ViewsCell";
import "./articles.css";

const STATUS_LABEL: Record<AdminArticle["status"], string> = {
  draft: "Qaralama",
  scheduled: "Planlaşdırma",
  published: "Dərc",
  archived: "Arxiv",
};

const SORT_OPTIONS: { value: AdminArticleSort; label: string }[] = [
  { value: "created_desc", label: "Əlavə olunma: ən yeni" },
  { value: "created_asc", label: "Əlavə olunma: ən köhnə" },
  { value: "published_desc", label: "Dərc tarixi: ən yeni" },
  { value: "published_asc", label: "Dərc tarixi: ən köhnə" },
];

const SEARCH_DEBOUNCE_MS = 350;
const PAGE_SIZE = 20;

export function ArticlesListPage() {
  const { categories } = useCategories();
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState<AdminArticleSort>("created_desc");
  const wasSearchActive = useRef(false);

  const trimmedQuery = searchQuery.trim();
  const isSearchActive = trimmedQuery.length >= 2;

  const loadPage = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchArticles(targetPage, PAGE_SIZE, sort);
        setArticles(result.items);
        setPage(result.page);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Xəbərlər yüklənmədi");
        setArticles([]);
      } finally {
        setLoading(false);
      }
    },
    [sort],
  );

  useEffect(() => {
    if (isSearchActive) return;
    void loadPage(page);
  }, [isSearchActive, page, loadPage]);

  useEffect(() => {
    if (!isSearchActive) {
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearching(true);
      setError(null);
      searchArticles(trimmedQuery, page, PAGE_SIZE, sort)
        .then((result) => {
          if (!cancelled) {
            setArticles(result.items);
            setPage(result.page);
            setTotalPages(result.totalPages);
            setTotal(result.total);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof ApiError ? err.message : "Axtarış uğursuz oldu");
            setArticles([]);
            setTotal(0);
            setTotalPages(1);
          }
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmedQuery, isSearchActive, page, sort]);

  useEffect(() => {
    setPage(1);
  }, [trimmedQuery]);

  useEffect(() => {
    if (wasSearchActive.current && !isSearchActive) {
      setPage(1);
    }
    wasSearchActive.current = isSearchActive;
  }, [isSearchActive]);

  async function handleDelete(id: string, title: string) {
    if (!confirm(`"${title}" silinsin?`)) return;
    try {
      await deleteArticle(id);
      const nextPage =
        articles.length === 1 && page > 1 ? page - 1 : page;

      if (nextPage !== page) {
        setPage(nextPage);
        return;
      }

      if (isSearchActive) {
        const result = await searchArticles(trimmedQuery, page, PAGE_SIZE, sort);
        setArticles(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } else {
        await loadPage(page);
      }
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Silinmədi");
    }
  }

  function titleFor(article: AdminArticle) {
    return (
      article.translations.find((t) => t.locale === "az")?.title ??
      article.translations[0]?.title ??
      article.slug
    );
  }

  const listHint = useMemo(() => {
    if (isSearchActive && searching) return "Axtarılır...";
    if (total === 0) {
      return isSearchActive ? "Heç bir nəticə yoxdur" : "Hələ xəbər yoxdur";
    }
    if (isSearchActive) {
      return `${total} nəticə tapıldı`;
    }
    return `Cəmi ${total} xəbər`;
  }, [isSearchActive, searching, total]);

  const showLoading = loading || (isSearchActive && searching);
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1 className="admin-page__title">Xəbərlər</h1>
          <p className="admin-page__subtitle">{listHint}</p>
        </div>
        <Link to="/articles/new" className="btn btn--primary">
          + Yeni xəbər
        </Link>
      </header>

      <div className="admin-search-bar">
        <label className="admin-search-bar__field">
          <span className="admin-search-bar__label">Axtarış</span>
          <input
            type="search"
            className="admin-search-bar__input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder=""
            autoComplete="off"
          />
        </label>
        {searchQuery.trim().length > 0 && searchQuery.trim().length < 2 ? (
          <p className="admin-search-bar__hint">Ən azı 2 simvol daxil edin</p>
        ) : null}
        <label className="admin-search-bar__field admin-search-bar__field--sort">
          <span className="admin-search-bar__label">Sıralama</span>
          <select
            className="admin-search-bar__input"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as AdminArticleSort);
              setPage(1);
            }}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        {isSearchActive ? (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setSearchQuery("")}
          >
            Təmizlə
          </button>
        ) : null}
      </div>

      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      {showLoading ? <p className="admin-muted">Yüklənir...</p> : null}

      {!showLoading && articles.length === 0 ? (
        <p className="admin-muted">
          {isSearchActive ? "Heç bir xəbər tapılmadı." : "Hələ xəbər yoxdur."}
        </p>
      ) : null}

      {!showLoading && articles.length > 0 ? (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Başlıq (AZ)</th>
                  <th>Kateqoriya</th>
                  <th>Status</th>
                  <th>Tarix</th>
                  <th>Manşet</th>
                  <th>Oxunuş</th>
                  <th aria-label="Əməliyyatlar" />
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <span className="admin-table__title">{titleFor(article)}</span>
                      <span className="admin-table__slug">{article.slug}</span>
                    </td>
                    <td>{categoryLabel(categories, article.category)}</td>
                  <td>
                    <span
                      className={`status-pill status-pill--${article.status}`}
                    >
                      {STATUS_LABEL[article.status]}
                    </span>
                  </td>
                  <td>
                    <span className="admin-table__date">
                      {article.publishedAt
                        ? `${article.status === "scheduled" ? "Plan" : "Dərc"}: ${formatBakuScheduleLabel(article.publishedAt)}`
                        : "Dərc olunmayıb"}
                    </span>
                    <span className="admin-table__slug">
                      Əlavə: {formatBakuScheduleLabel(article.createdAt)}
                    </span>
                  </td>
                    <td>{article.isFeatured ? "Bəli" : "—"}</td>
                    <td>
                      <ViewsCell
                        article={article}
                        onUpdated={(updated) =>
                          setArticles((prev) =>
                            prev.map((a) => (a.id === updated.id ? updated : a)),
                          )
                        }
                      />
                    </td>
                    <td className="admin-table__actions">
                      <Link to={`/articles/${article.id}`} className="btn btn--ghost">
                        Redaktə
                      </Link>
                      <button
                        type="button"
                        className="btn btn--danger"
                        onClick={() => void handleDelete(article.id, titleFor(article))}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <nav className="admin-pagination" aria-label="Xəbər səhifələri">
              <button
                type="button"
                className="btn btn--ghost"
                disabled={!canGoPrev}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Əvvəl
              </button>
              <span className="admin-pagination__info">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={!canGoNext}
                onClick={() => setPage((p) => p + 1)}
              >
                Növbəti →
              </button>
            </nav>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
