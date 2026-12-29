import { useEffect } from "react";
import { AdBanner } from "../../components/ad-banner/AdBanner";
import { CategoryNewsGrid } from "../../components/category-news-grid/CategoryNewsGrid";
import { PageContainer } from "../../components/page-container/PageContainer";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { useI18n } from "../../i18n";
import { PageMeta } from "../../shared/seo/PageMeta";
import { SITE_NAME } from "../../shared/seo/site-config";
import "../home/home-page.css";

/** Bütün xəbərlər, səhifələrlə. */
export function LatestPage() {
  const { locale, t } = useI18n();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <PageMeta
        title={`${t("news.allTitle")} | ${SITE_NAME}`}
        description={t("seo.homeDescription")}
        canonicalPath="/latest"
        locale={locale}
        type="website"
      />
      <SiteNavbar />
      <PageContainer as="main" className="home-page">
        <CategoryNewsGrid />
        <AdBanner />
      </PageContainer>
    </>
  );
}
