import { Link } from "react-router-dom";
import { PageContainer } from "../../components/page-container/PageContainer";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { useI18n } from "../../i18n";
import { PageMeta } from "../../shared/seo/PageMeta";
import "../article/article-page.css";

export function NotFoundPage() {
  const { locale, t } = useI18n();

  return (
    <>
      <PageMeta
        title={t("notFound.seoTitle")}
        description={t("seo.articleNotFoundDescription")}
        canonicalPath="/"
        locale={locale}
        noIndex
      />
      <SiteNavbar />
      <PageContainer as="main" className="article-page">
        <div className="article-page__not-found">
          <h1 className="article-page__not-found-title">
            {t("notFound.title")}
          </h1>
          <p className="article-page__not-found-text">
            {t("notFound.text")}
          </p>
          <Link className="article-page__home-btn" to="/">
            {t("article.backToHome")}
          </Link>
        </div>
      </PageContainer>
    </>
  );
}
