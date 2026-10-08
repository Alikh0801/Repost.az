import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { NewsCard } from "../../components/news-card/NewsCard";
import { PageContainer } from "../../components/page-container/PageContainer";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { useI18n } from "../../i18n";
import { useArticleSearch } from "../../shared/hooks/use-article-search";
import { PageMeta } from "../../shared/seo/PageMeta";
import "./search-page.css";

const CLOCK_TICK_MS = 60_000;

export function SearchPage() {
  const { locale, t } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get("q") ?? "";
  const pageParam = Math.max(1, Number(searchParams.get("page")) || 1);

  // Qaralama URL-dəki sorğuya bağlıdır: q dəyişəndə input yeni dəyəri göstərir
  const [draftState, setDraftState] = useState({ q: qParam, value: qParam });
  const draft = draftState.q === qParam ? draftState.value : qParam;
  const setDraft = (value: string) => setDraftState({ q: qParam, value });
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, CLOCK_TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  const { articles, loading, error, total, totalPages, isQueryValid } =
    useArticleSearch(qParam, pageParam);

  const canGoPrev = pageParam > 1;
  const canGoNext = pageParam < totalPages;

  const resultsLabel = useMemo(() => {
    if (!isQueryValid) return null;
    if (loading) return t("search.searching");
    return t("search.resultsCount").replace("{count}", String(total));
  }, [isQueryValid, loading, total, t]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (next.length < 2) return;
    // Göndərilmiş qaralama yaddaşda qalmasın: geri qayıdanda köhnə sorğu öz dəyərini göstərsin
    setDraftState({ q: next, value: next });
    const params = new URLSearchParams({ q: next });
    setSearchParams(params);
  }

  function goToPage(nextPage: number) {
    const params = new URLSearchParams({ q: qParam, page: String(nextPage) });
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const seoTitle = isQueryValid
    ? t("search.seoTitle").replace("{query}", qParam)
    : t("search.pageTitle");

  return (
    <>
      <PageMeta
        title={seoTitle}
        description={t("search.seoDescription")}
        canonicalPath="/search"
        locale={locale}
        type="website"
        noIndex
      />
      <SiteNavbar />
      <PageContainer as="main" className="search-page">
        <header className="search-page__header">
          <h1 className="search-page__title">{t("search.pageTitle")}</h1>
          <form className="search-page__form" onSubmit={submitSearch}>
            <label className="search-page__field">
              <span className="visually-hidden">{t("search.inputLabel")}</span>
              <input
                type="search"
                name="q"
                className="search-page__input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t("search.placeholder")}
                minLength={2}
                autoComplete="off"
                enterKeyHint="search"
              />
            </label>
            <button type="submit" className="search-page__submit">
              {t("search.submit")}
            </button>
          </form>
          {resultsLabel ? (
            <p className="search-page__meta">{resultsLabel}</p>
          ) : null}
        </header>

        {!isQueryValid ? (
          <p className="search-page__hint">{t("search.minLength")}</p>
        ) : null}

        {error ? <p className="search-page__error">{error}</p> : null}

        {isQueryValid && !loading && articles.length === 0 && !error ? (
          <p className="search-page__empty">{t("search.noResults")}</p>
        ) : null}

        {loading ? (
          <p className="search-page__loading">{t("common.loading")}</p>
        ) : null}

        {articles.length > 0 ? (
          <>
            <ul className="search-page__grid">
              {articles.map((article) => (
                <li key={article.id}>
                  <NewsCard article={article} now={now} />
                </li>
              ))}
            </ul>

            {totalPages > 1 ? (
              <nav
                className="search-page__pagination"
                aria-label={t("news.paginationAria")}
              >
                <button
                  type="button"
                  className="search-page__page-btn"
                  disabled={!canGoPrev}
                  onClick={() => goToPage(pageParam - 1)}
                >
                  {t("news.paginationPrev")}
                </button>
                <span className="search-page__page-info">
                  {pageParam} / {totalPages}
                </span>
                <button
                  type="button"
                  className="search-page__page-btn"
                  disabled={!canGoNext}
                  onClick={() => goToPage(pageParam + 1)}
                >
                  {t("news.paginationNext")}
                </button>
              </nav>
            ) : null}
          </>
        ) : null}

        <button
          type="button"
          className="search-page__back"
          onClick={() => navigate("/")}
        >
          {t("article.backToHome")}
        </button>
      </PageContainer>
    </>
  );
}
