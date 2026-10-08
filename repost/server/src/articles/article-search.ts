import { Article, ArticleStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

export type ArticleSearchOptions = {
  q: string;
  page?: number;
  limit?: number;
  status?: ArticleStatus;
  orderBy?: Prisma.Sql;
};

export type ArticleSearchResult = {
  articles: Article[];
  total: number;
  page: number;
  limit: number;
};

function normalizeQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ");
}

/** ILIKE-də istifadəçinin `%`, `_` və `\` simvolları hərfi axtarılsın (Postgres default escape: `\`). */
function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export async function searchArticles(
  prisma: PrismaService,
  options: ArticleSearchOptions,
): Promise<ArticleSearchResult> {
  const term = normalizeQuery(options.q);
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 20, 50);

  if (term.length < 2) {
    return { articles: [], total: 0, page, limit };
  }

  const pattern = `%${escapeLike(term)}%`;
  const status = options.status ?? ArticleStatus.published;
  const skip = (page - 1) * limit;

  const textMatch = Prisma.sql`(
    a.slug ILIKE ${pattern}
    OR a.content->'az'->>'title' ILIKE ${pattern}
    OR a.content->'az'->>'summary' ILIKE ${pattern}
    OR COALESCE(a.content->'ru'->>'title', '') ILIKE ${pattern}
    OR COALESCE(a.content->'ru'->>'summary', '') ILIKE ${pattern}
  )`;

  const [idRows, countRows] = await Promise.all([
    prisma.$queryRaw<{ id: string }[]>`
      SELECT a.id
      FROM articles a
      WHERE ${textMatch}
        AND a.status = ${status}::"ArticleStatus"
      ORDER BY a.published_at DESC NULLS LAST, a.created_at DESC
      LIMIT ${limit}
      OFFSET ${skip}
    `,
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count
      FROM articles a
      WHERE ${textMatch}
        AND a.status = ${status}::"ArticleStatus"
    `,
  ]);

  const ids = idRows.map((row) => row.id);
  const total = Number(countRows[0]?.count ?? 0);

  if (ids.length === 0) {
    return { articles: [], total, page, limit };
  }

  const rows = await prisma.article.findMany({
    where: { id: { in: ids } },
  });

  const byId = new Map(rows.map((row) => [row.id, row]));
  const articles = ids
    .map((id) => byId.get(id))
    .filter((row): row is Article => row !== undefined);

  return { articles, total, page, limit };
}

export async function searchArticlesAdmin(
  prisma: PrismaService,
  options: ArticleSearchOptions,
): Promise<ArticleSearchResult> {
  const term = normalizeQuery(options.q);
  const page = options.page ?? 1;
  const limit = Math.min(options.limit ?? 50, 100);

  if (term.length < 2) {
    return { articles: [], total: 0, page, limit };
  }

  const pattern = `%${escapeLike(term)}%`;
  const skip = (page - 1) * limit;

  const textMatch = Prisma.sql`(
    a.slug ILIKE ${pattern}
    OR a.content->'az'->>'title' ILIKE ${pattern}
    OR a.content->'az'->>'summary' ILIKE ${pattern}
    OR COALESCE(a.content->'ru'->>'title', '') ILIKE ${pattern}
    OR COALESCE(a.content->'ru'->>'summary', '') ILIKE ${pattern}
  )`;

  const statusFilter =
    options.status !== undefined
      ? Prisma.sql`AND a.status = ${options.status}::"ArticleStatus"`
      : Prisma.empty;

  const [idRows, countRows] = await Promise.all([
    prisma.$queryRaw<{ id: string }[]>`
      SELECT a.id
      FROM articles a
      WHERE ${textMatch}
      ${statusFilter}
      ORDER BY ${options.orderBy ?? Prisma.sql`a.created_at DESC`}
      LIMIT ${limit}
      OFFSET ${skip}
    `,
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count
      FROM articles a
      WHERE ${textMatch}
      ${statusFilter}
    `,
  ]);

  const ids = idRows.map((row) => row.id);
  const total = Number(countRows[0]?.count ?? 0);

  if (ids.length === 0) {
    return { articles: [], total, page, limit };
  }

  const rows = await prisma.article.findMany({
    where: { id: { in: ids } },
  });

  const byId = new Map(rows.map((row) => [row.id, row]));
  const articles = ids
    .map((id) => byId.get(id))
    .filter((row): row is Article => row !== undefined);

  return { articles, total, page, limit };
}
