import { useMemo } from "react";
import { useI18n } from "../../i18n";
import { fetchArticleBySlug } from "../api/articles";
import { recordArticleViewOnce } from "../lib/record-article-view";
import { pickArticleDetail } from "../lib/pick-locale";
import type { NewsArticle } from "../types/article";
import { useApiResource } from "./use-api-resource";

export function useArticle(slug: string | undefined) {
  const { locale } = useI18n();
  const decoded = slug ? decodeURIComponent(slug) : null;

  const { data, loading, error } = useApiResource(decoded, () =>
    fetchArticleBySlug(decoded!).then((article) => {
      recordArticleViewOnce(article.slug);
      return article;
    }),
  );

  const article = useMemo<NewsArticle | null>(
    () => (data ? pickArticleDetail(data, locale) : null),
    [data, locale],
  );

  return { article, loading, error };
}
