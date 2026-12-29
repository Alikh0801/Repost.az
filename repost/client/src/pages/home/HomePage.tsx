import { useEffect, useMemo, useRef } from "react";
import { useCatalog } from "../../app/context/use-catalog";
import { AdBanner } from "../../components/ad-banner/AdBanner";
import { CategoryNewsGrid } from "../../components/category-news-grid/CategoryNewsGrid";
import { HomeSection } from "../../components/home-section/HomeSection";
import { LatestList } from "../../components/latest-list/LatestList";
import { LeadStory } from "../../components/lead-story/LeadStory";
import { PageContainer } from "../../components/page-container/PageContainer";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { useI18n } from "../../i18n";
import { useHeroNews } from "../../shared/hooks/use-hero-news";
import { useNewsList } from "../../shared/hooks/use-news-list";
import { PageMeta } from "../../shared/seo/PageMeta";
import { HOME_VIEW_ID } from "../../shared/types/catalog";
import "./home-page.css";

/** Ana səhifədə ayrıca blok kimi göstərilən rubrikalar (sıra ilə). */
const HOME_SECTIONS = ["economy", "society", "sports"] as const;
const LATEST_COUNT = 7;

function HomeFront() {
  const { t } = useI18n();
  const hero = useHeroNews(HOME_VIEW_ID);
  const latest = useNewsList(LATEST_COUNT + 1);

  const loading = hero.loading || latest.loading;
  // Əsas xəbəri admin "Hero" ilə seçir; seçilməyibsə ən son xəbər
  const lead = hero.items[0] ?? latest.articles[0];

  const latestArticles = useMemo(
    () =>
      latest.articles
        .filter((article) => article.id !== lead?.id)
        .slice(0, LATEST_COUNT),
    [latest.articles, lead?.id],
  );
  const shownIds = useMemo(
    () =>
      new Set([
        ...(lead ? [lead.id] : []),
        ...latestArticles.map((article) => article.id),
      ]),
    [lead, latestArticles],
  );

  if (loading) {
    return <p className="home-page__status">{t("common.loading")}</p>;
  }

  if (!lead) {
    return (
      <p className="home-page__status">
        {latest.error ? t("common.error") : t("common.emptyHome")}
      </p>
    );
  }

  return (
    <>
      <div className="home-page__top">
        <LeadStory article={lead} />
        <LatestList articles={latestArticles} />
      </div>
      <div className="home-page__sections">
        {HOME_SECTIONS.map((category) => (
          <HomeSection
            key={category}
            category={category}
            shownIds={shownIds}
            shownMax={LATEST_COUNT + 1}
          />
        ))}
      </div>
    </>
  );
}

export function HomePage() {
  const { locale, t } = useI18n();
  const { activeView } = useCatalog();
  const isHome = activeView === HOME_VIEW_ID;

  // Rubrika dəyişəndə səhifənin əvvəlinə qayıt (ilk açılışda yox)
  const previousView = useRef(activeView);
  useEffect(() => {
    if (previousView.current === activeView) return;
    previousView.current = activeView;
    window.scrollTo(0, 0);
  }, [activeView]);

  return (
    <>
      <PageMeta
        title={t("seo.homeTitle")}
        description={t("seo.homeDescription")}
        canonicalPath="/"
        locale={locale}
        type="website"
      />
      <SiteNavbar />
      <PageContainer as="main" className="home-page">
        {isHome ? (
          <>
            <h1 className="visually-hidden">{t("seo.homeTitle")}</h1>
            <HomeFront />
          </>
        ) : (
          <CategoryNewsGrid />
        )}
        <AdBanner />
      </PageContainer>
    </>
  );
}
