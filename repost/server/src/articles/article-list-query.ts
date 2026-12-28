import { Article, ArticleStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

export type ArticleListRow = Pick<
  Article,
  | "id"
  | "slug"
  | "categorySlug"
  | "coverImageUrl"
  | "publishedAt"
  | "createdAt"
  | "isFeatured"
  | "content"
>;

/** Kartlar üçün sətirlər: content-dən hər iki dilin `body`-si çıxarılır (siyahıda lazım deyil, ən ağır hissədir). */
export function queryPublishedListRows(
  prisma: PrismaService,
  options: {
    where?: Prisma.Sql;
    orderBy: Prisma.Sql;
    limit: number;
    offset?: number;
  },
): Promise<ArticleListRow[]> {
  const extraWhere = options.where
    ? Prisma.sql`AND ${options.where}`
    : Prisma.empty;

  return prisma.$queryRaw<ArticleListRow[]>`
    SELECT
      a.id,
      a.slug,
      a.category_slug AS "categorySlug",
      a.cover_image_url AS "coverImageUrl",
      a.published_at AS "publishedAt",
      a.created_at AS "createdAt",
      a.is_featured AS "isFeatured",
      (a.content #- '{az,body}') #- '{ru,body}' AS content
    FROM articles a
    WHERE a.status = ${ArticleStatus.published}::"ArticleStatus"
      ${extraWhere}
    ORDER BY ${options.orderBy}
    LIMIT ${options.limit}
    OFFSET ${options.offset ?? 0}
  `;
}
