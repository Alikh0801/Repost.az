import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArticleBody } from "../../components/article-body/ArticleBody";
import { LatestList } from "../../components/latest-list/LatestList";
import { PageContainer } from "../../components/page-container/PageContainer";
import { RelatedNewsSection } from "../../components/related-news-section/RelatedNewsSection";
import { ShareBar } from "../../components/share-bar/ShareBar";
import { SiteNavbar } from "../../components/site-navbar/SiteNavbar";
import { categoryHomePath, useCatalog } from "../../app/context/use-catalog";
import { useI18n } from "../../i18n";
import { useArticle } from "../../shared/hooks/use-article";
import { useNewsList } from "../../shared/hooks/use-news-list";
import { articlePath } from "../../shared/lib/article-path";
import { formatNewsPublished } from "../../shared/lib/format-news-published";
import { ArticleJsonLd } from "../../shared/seo/ArticleJsonLd";
import { PageMeta } from "../../shared/seo/PageMeta";
import { absoluteUrl, SITE_NAME } from "../../shared/seo/site-config";
import { truncateMetaDescription } from "../../shared/seo/set-page-meta";
import "./article-page.css";

const LATEST_COUNT = 7;

export function ArticlePage() {
  const { articleId: articleSlug } = useParams<{ articleId: string }>();
  const { locale, t } = useI18n();
  const { categoryLabel } = useCatalog();
  const { article, loading, error } = useArticle(articleSlug);
  const { articles: latest } = useNewsList(LATEST_COUNT + 1);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [articleSlug]);

  if (loading) {
    return (
      <>
        <PageMeta
          title={t("seo.homeTitle")}
          description={t("seo.homeDescription")}
          canonicalPath="/"
          locale={locale}
        />
        <SiteNavbar />
        <PageContainer as="main" className="article-page">
          <p className="article-page__loading">{t("common.loading")}</p>
        </PageContainer>
      </>
    );
  }

  if (!article || error) {
    return (
      <>
        <PageMeta
          title={t("seo.articleNotFoundTitle")}
          description={t("seo.articleNotFoundDescription")}
          canonicalPath="/"
          locale={locale}
          noIndex
        />
        <SiteNavbar />
        <PageContainer as="main" className="article-page">
          <div className="article-page__not-found">
            <h1 className="article-page__not-found-title">
              {t("article.notFoundTitle")}
            </h1>
            <p className="article-page__not-found-text">
              {t("article.notFoundText")}
            </p>
            <Link className="article-page__home-btn" to="/">
              {t("article.backToHome")}
            </Link>
          </div>
        </PageContainer>
      </>
    );
  }

  const now = new Date();
  const publishedLabel = formatNewsPublished(
    article.publishedAt,
    locale,
    t("news.today"),
    now,
  );

  const metaTitle = `${article.title} | ${SITE_NAME}`;
  const metaDescription = truncateMetaDescription(article.summary);

  return (
    <>
      <PageMeta
        title={metaTitle}
        description={metaDescription}
        canonicalPath={articlePath(article)}
        imageUrl={article.imageUrl}
        locale={locale}
        type="article"
      />
      <ArticleJsonLd article={article} locale={locale} />
      <SiteNavbar />
      <PageContainer as="main" className="article-page">
        <div className="article-page__layout">
          <article className="article-detail">
            <header className="article-detail__header">
              <Link
                className="article-detail__category"
                to={categoryHomePath(article.category)}
              >
                {categoryLabel(article.category)}
              </Link>
              <h1 className="article-detail__title">{article.title}</h1>
              <div className="article-detail__meta-row">
                <p className="article-detail__meta">
                  <time dateTime={article.publishedAt}>{publishedLabel}</time>
                </p>
                <ShareBar
                  url={absoluteUrl(articlePath(article))}
                  title={article.title}
                />
              </div>
            </header>

            <figure className="article-detail__figure">
              <img
                className="article-detail__image"
                src={article.imageUrl}
                alt={article.imageAlt}
              />
            </figure>

            <p className="article-detail__lead">{article.summary}</p>

            <ArticleBody body={article.body} />
          </article>

          <aside className="article-page__latest">
            <LatestList
              articles={latest
                .filter((item) => item.id !== article.id)
                .slice(0, LATEST_COUNT)}
            />
          </aside>
        </div>

        <RelatedNewsSection articleSlug={article.slug} />
      </PageContainer>
    </>
  );
}
