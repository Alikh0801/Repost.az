import type {
  AdminArticle,
  AdminArticleSort,
  ArticleFormPayload,
} from "../types/article";
import { apiRequest } from "./client";

export type AdminArticlesPage = {
  items: AdminArticle[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function fetchArticles(
  page = 1,
  limit = 20,
  sort: AdminArticleSort = "created_desc",
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort,
  });
  return apiRequest<AdminArticlesPage>(`/admin/articles?${params}`);
}

export function fetchArticle(id: string) {
  return apiRequest<AdminArticle>(`/admin/articles/${id}`);
}

export function createArticle(payload: ArticleFormPayload) {
  return apiRequest<AdminArticle>("/admin/articles", {
    method: "POST",
    body: payload,
  });
}

export function updateArticle(id: string, payload: ArticleFormPayload) {
  return apiRequest<AdminArticle>(`/admin/articles/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

export function searchArticles(
  q: string,
  page = 1,
  limit = 20,
  sort: AdminArticleSort = "created_desc",
) {
  const params = new URLSearchParams({
    q,
    page: String(page),
    limit: String(limit),
    sort,
  });
  return apiRequest<{
    items: AdminArticle[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    query: string;
  }>(`/admin/articles/search?${params}`);
}

export function setArticleBonusViews(id: string, bonusViews: number) {
  return apiRequest<AdminArticle>(`/admin/articles/${id}/bonus-views`, {
    method: "PATCH",
    body: { bonusViews },
  });
}

export function deleteArticle(id: string) {
  return apiRequest<{ deleted: boolean }>(`/admin/articles/${id}`, {
    method: "DELETE",
  });
}
