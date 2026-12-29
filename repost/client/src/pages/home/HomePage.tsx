import { useEffect, useMemo, useRef } from "react";
import { useCatalog } from "../../app/context/use-catalog";
import { AdBanner } from "../../components/ad-banner/AdBanner";
import { CategoryNewsGrid } from "../../components/category-news-grid/CategoryNewsGrid";
import { NewsFeedGrid } from "../../components/category-news-grid/NewsFeedGrid";
import { HomeSection } from "../../components/home-section/HomeSection";
import { LeadStory } from "../../components/lead-story/LeadStory";
import { PageContainer } from "../../components/page-container/PageContainer";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { useI18n } from "../../i18n";
import { useHeroNews } from "../../shared/hooks/use-hero-news";
import {
  NEWS_FEED_PAGE_SIZE,
  useNewsFeed,
} from "../../shared/hooks/use-news-feed";
import { useNewsList } from "../../shared/hooks/use-news-list";
import { PageMeta } from "../../shared/seo/PageMeta";
import { HOME_VIEW_ID } from "../../shared/types/catalog";
import "./home-page.css";

/** Ana səhifədə ayrıca blok kimi göstərilən rubrikalar (sıra ilə). */
const HOME_SECTIONS = ["economy", "society", "sports"] as const;

function HomeFront() {
  const { t } = useI18n();
  const hero = useHeroNews(HOME_VIEW_ID);
  const feed = useNewsFeed(HOME_VIEW_ID);

  // Əsas xəbəri admin "Hero" ilə seçir; seçilməyibsə ən son xəbər
  const needsFallback = !hero.loading && hero.items.length === 0;
  const fallback = useNewsList(1, undefined, needsFallback);
  const lead = hero.items[0] ?? fallback.articles[0];

  // Əsas xəbər bəlli olana qədər gözlə: kartlarda görünüb sonra yox olmasın
  const loading = feed.loading || hero.loading || fallback.loading;
  const cards = useMemo(
    () => feed.articles.filter((article) => article.id !== lead?.id),
    [feed.articles, lead?.id],
  );
  const shownIds = useMemo(
    () =>
      new Set([
        ...(lead ? [lead.id] : []),
        ...feed.articles.map((article) => article.id),
      ]),
    [lead, feed.articles],
  );

  return (
    <>
      {lead ? <LeadStory article={lead} /> : null}
      <div className="home-page__latest">
        <NewsFeedGrid
          feed={{ ...feed, articles: cards, loading }}
          title={t("news.homeGridTitle")}
          emptyText={t("common.emptyHome")}
          heading="h2"
        />
      </div>
      {!loading && feed.page === 1 ? (
        <div className="home-page__sections">
          {HOME_SECTIONS.map((category) => (
            <HomeSection
              key={category}
              category={category}
              shownIds={shownIds}
              shownMax={NEWS_FEED_PAGE_SIZE + 1}
            />
          ))}
        </div>
      ) : null}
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
