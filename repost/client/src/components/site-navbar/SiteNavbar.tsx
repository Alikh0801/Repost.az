import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import {
  HOME_VIEW_ID,
  type CatalogId,
} from "../../shared/types/catalog";
import { formatNavbarDate } from "../../shared/lib/format-navbar-date";
import { PageContainer } from "../page-container/PageContainer";
import "./site-navbar.css";

const NAVBAR_DATE_TICK_MS = 60_000;

export function SiteNavbar() {
  const { locale, t } = useI18n();
  const { activeView, setActiveView, catalog } = useCatalog();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [now, setNow] = useState(() => new Date());

  const selectCategory = (id: CatalogId) => {
    // Home link göstərilmir; eyni rubrika yenidən kliklənsə home rejiminə qayıtsın.
    setActiveView(activeView === id ? HOME_VIEW_ID : id);
  };

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, NAVBAR_DATE_TICK_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const dateLabel = useMemo(() => formatNavbarDate(now, locale), [now, locale]);

  // Qaralama səhifəyə bağlıdır: başqa səhifəyə keçəndə avtomatik boşalır
  const [draftState, setDraftState] = useState({ pathname, value: "" });
  const searchDraft = draftState.pathname === pathname ? draftState.value : "";
  const setSearchDraft = (value: string) => setDraftState({ pathname, value });

  function submitNavbarSearch(event: FormEvent) {
    event.preventDefault();
    const q = searchDraft.trim();
    if (q.length < 2) return;
    setSearchDraft("");
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="site-navbar">
      <PageContainer className="site-navbar__container">
      <div className="site-navbar__inner">
        <div className="site-navbar__top-row">
          <time className="site-navbar__date" dateTime={dateLabel.iso}>
            {dateLabel.label}
          </time>
          <form
            className="site-navbar__search"
            role="search"
            aria-label={t("search.navLabel")}
            onSubmit={submitNavbarSearch}
          >
            <label className="visually-hidden" htmlFor="site-navbar-search">
              {t("search.inputLabel")}
            </label>
            <input
              id="site-navbar-search"
              type="search"
              className="site-navbar__search-input"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder={t("search.navPlaceholder")}
              minLength={2}
              autoComplete="off"
            />
            <button type="submit" className="site-navbar__search-btn">
              {t("search.submit")}
            </button>
          </form>
        </div>
        <nav className="site-navbar__nav" aria-label={t("nav.ariaLabel")}>
          <ul className="site-nav__list">
            {catalog.map(({ id, labelAz, labelRu }) => (
              <li key={id} className="site-nav__item">
                <button
                  type="button"
                  className="site-nav__tab"
                  data-active={activeView === id}
                  aria-pressed={activeView === id}
                  onClick={() => selectCategory(id)}
                >
                  {locale === "ru" ? labelRu : labelAz}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      </PageContainer>
    </header>
  );
}
