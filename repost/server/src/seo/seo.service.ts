import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ArticleStatus } from "@prisma/client";
import { parsePublicArticleContent } from "../articles/article-content";
import { normalizeStoredMediaUrl } from "../common/media-url";
import { PrismaService } from "../prisma/prisma.service";

const SITE_NAME = "Repost.az";
const DEFAULT_DESCRIPTION =
  "Obyektiv, tərəfsiz və qərəzsiz xəbər portalı. Siyasət, iqtisadiyyat, idman, cəmiyyət və dünya xəbərləri - Repost.az.";

type ShareMeta = {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  type: "article" | "website";
  publishedAt?: string;
};

@Injectable()
export class SeoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  getSiteUrl(): string {
    return (
      this.config.get<string>("SITE_URL") ??
      this.config.get<string>("PUBLIC_BASE_URL") ??
      "http://localhost:5173"
    ).replace(/\/$/, "");
  }

  buildRobotsTxt(): string {
    const siteUrl = this.getSiteUrl();
    return [
      "User-agent: *",
      "Allow: /",
      "",
      `Sitemap: ${siteUrl}/sitemap.xml`,
      "",
    ].join("\n");
  }

  async buildSitemapXml(): Promise<string> {
    const siteUrl = this.getSiteUrl();
    const articles = await this.prisma.article.findMany({
      where: { status: ArticleStatus.published },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
    });

    const urls = [
      {
        loc: `${siteUrl}/`,
        lastmod: articles[0]?.updatedAt ?? new Date(),
        changefreq: "hourly",
        priority: "1.0",
      },
      ...articles.map((article) => ({
        loc: `${siteUrl}/article/${encodeURIComponent(article.slug)}`,
        lastmod: article.updatedAt,
        changefreq: "weekly",
        priority: "0.8",
      })),
    ];

    const body = urls
      .map(
        (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod.toISOString()}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
      )
      .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;
  }

  /** Sosial şəbəkə botları üçün (JS işlətmirlər) OG meta-teqli HTML; null → xəbər tapılmadı. */
  async buildArticleShareHtml(slug: string): Promise<string | null> {
    const siteUrl = this.getSiteUrl();
    const article = await this.prisma.article.findFirst({
      where: { slug, status: ArticleStatus.published },
      select: {
        slug: true,
        coverImageUrl: true,
        publishedAt: true,
        createdAt: true,
        content: true,
      },
    });

    if (!article) return null;

    const { az } = parsePublicArticleContent(article.content);
    return renderShareHtml({
      title: `${az.title} | ${SITE_NAME}`,
      description: truncate(az.summary || DEFAULT_DESCRIPTION, 200),
      url: `${siteUrl}/article/${encodeURIComponent(article.slug)}`,
      imageUrl: this.absoluteImageUrl(article.coverImageUrl),
      type: "article",
      publishedAt: (article.publishedAt ?? article.createdAt).toISOString(),
    });
  }

  buildDefaultShareHtml(): string {
    const siteUrl = this.getSiteUrl();
    return renderShareHtml({
      title: `${SITE_NAME} - Obyektiv, tərəfsiz və qərəzsiz xəbər portalı`,
      description: DEFAULT_DESCRIPTION,
      url: `${siteUrl}/`,
      imageUrl: `${siteUrl}/logo.jpg`,
      type: "website",
    });
  }

  private absoluteImageUrl(coverImageUrl: string | null): string {
    const siteUrl = this.getSiteUrl();
    const normalized = normalizeStoredMediaUrl(coverImageUrl);
    if (!normalized) return `${siteUrl}/logo.jpg`;
    if (/^https?:\/\//i.test(normalized)) return normalized;
    return `${siteUrl}${normalized.startsWith("/") ? "" : "/"}${normalized}`;
  }
}

function truncate(text: string, max: number): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 1).trimEnd()}…`;
}

function renderShareHtml(meta: ShareMeta): string {
  const e = escapeXml;
  const published = meta.publishedAt
    ? `\n<meta property="article:published_time" content="${e(meta.publishedAt)}">`
    : "";

  return `<!doctype html>
<html lang="az">
<head>
<meta charset="utf-8">
<title>${e(meta.title)}</title>
<meta name="description" content="${e(meta.description)}">
<link rel="canonical" href="${e(meta.url)}">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="az_AZ">
<meta property="og:type" content="${meta.type}">
<meta property="og:title" content="${e(meta.title)}">
<meta property="og:description" content="${e(meta.description)}">
<meta property="og:url" content="${e(meta.url)}">
<meta property="og:image" content="${e(meta.imageUrl)}">${published}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(meta.title)}">
<meta name="twitter:description" content="${e(meta.description)}">
<meta name="twitter:image" content="${e(meta.imageUrl)}">
</head>
<body>
<h1><a href="${e(meta.url)}">${e(meta.title)}</a></h1>
<p>${e(meta.description)}</p>
</body>
</html>`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
