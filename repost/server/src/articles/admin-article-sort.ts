import { Prisma } from "@prisma/client";

export const ADMIN_ARTICLE_SORTS = [
  "created_desc",
  "created_asc",
  "published_desc",
  "published_asc",
] as const;

export type AdminArticleSort = (typeof ADMIN_ARTICLE_SORTS)[number];

export const DEFAULT_ADMIN_ARTICLE_SORT: AdminArticleSort = "created_desc";

// Dərc tarixi olmayan (qaralama) xəbərlər hər iki istiqamətdə sona düşür
export const ADMIN_SORT_ORDER_BY: Record<
  AdminArticleSort,
  Prisma.ArticleOrderByWithRelationInput[]
> = {
  created_desc: [{ createdAt: "desc" }],
  created_asc: [{ createdAt: "asc" }],
  published_desc: [
    { publishedAt: { sort: "desc", nulls: "last" } },
    { createdAt: "desc" },
  ],
  published_asc: [
    { publishedAt: { sort: "asc", nulls: "last" } },
    { createdAt: "asc" },
  ],
};

export const ADMIN_SORT_SQL: Record<AdminArticleSort, Prisma.Sql> = {
  created_desc: Prisma.sql`a.created_at DESC`,
  created_asc: Prisma.sql`a.created_at ASC`,
  published_desc: Prisma.sql`a.published_at DESC NULLS LAST, a.created_at DESC`,
  published_asc: Prisma.sql`a.published_at ASC NULLS LAST, a.created_at ASC`,
};
