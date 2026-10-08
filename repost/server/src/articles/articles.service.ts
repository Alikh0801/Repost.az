import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ArticleStatus, Prisma } from "@prisma/client";
import slugify from "slugify";
import { parseBakuDatetimeLocal } from "../common/baku-time";
import { FixedWindowLimiter } from "../common/fixed-window-limiter";
import { incrementDailyViews } from "../common/increment-daily-views";
import { normalizeStoredMediaUrl } from "../common/media-url";
import { TtlCache } from "../common/ttl-cache";
import { CategoriesService } from "../categories/categories.service";
import { PrismaService } from "../prisma/prisma.service";
import {
  assertAzLocale,
  contentToPrismaJson,
  translationsToContent,
} from "./article-content";
import {
  toAdminArticle,
  toArticleDetail,
  toArticleListItem,
} from "./article.mapper";
import { CreateArticleDto } from "./dto/create-article.dto";
import { UpdateArticleDto } from "./dto/update-article.dto";
import {
  searchArticles,
  searchArticlesAdmin,
} from "./article-search";
import { queryPublishedListRows } from "./article-list-query";
import {
  ADMIN_SORT_ORDER_BY,
  ADMIN_SORT_SQL,
  DEFAULT_ADMIN_ARTICLE_SORT,
  type AdminArticleSort,
} from "./admin-article-sort";

const LATEST_FIRST = Prisma.sql`a.published_at DESC, a.created_at DESC`;

type PublicListResult = Awaited<ReturnType<ArticlesService["listPublicUncached"]>>;
type FeaturedList = Awaited<ReturnType<ArticlesService["listFeaturedUncached"]>>;
type ArticleDetail = Awaited<ReturnType<ArticlesService["getBySlugPublicUncached"]>>;
type RelatedList = Awaited<ReturnType<ArticlesService["getRelatedUncached"]>>;

@Injectable()
export class ArticlesService {
  private readonly featuredCache = new TtlCache<FeaturedList>(30_000);
  private readonly listCache = new TtlCache<PublicListResult>(30_000);
  private readonly articleCache = new TtlCache<ArticleDetail>(45_000);
  private readonly relatedCache = new TtlCache<RelatedList>(60_000);
  private readonly readerViewWindow = new FixedWindowLimiter(60_000, 20_000);
  private readonly ipViewWindow = new FixedWindowLimiter(60_000, 20_000);
  private readonly maxViewsPerIpPerMinute: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
    config: ConfigService,
  ) {
    this.maxViewsPerIpPerMinute = Number(
      config.get<string>("VIEW_MAX_PER_IP_PER_MIN", "30"),
    );
  }

  async listPublic(category?: string, page = 1, limit = 20) {
    const cacheKey = `list:${category ?? "all"}:${page}:${limit}`;
    if (page === 1 && limit <= 100) {
      const cached = this.listCache.get(cacheKey);
      if (cached) return cached;
    }

    const result = await this.listPublicUncached(category, page, limit);
    if (page === 1 && limit <= 100) {
      this.listCache.set(cacheKey, result);
    }
    return result;
  }

  private async listPublicUncached(category?: string, page = 1, limit = 20) {
    const where: Prisma.ArticleWhereInput = {
      status: ArticleStatus.published,
      ...(category ? { categorySlug: category } : {}),
    };

    const [total, articles] = await Promise.all([
      this.prisma.article.count({ where }),
      queryPublishedListRows(this.prisma, {
        where: category ? Prisma.sql`a.category_slug = ${category}` : undefined,
        orderBy: LATEST_FIRST,
        limit,
        offset: (page - 1) * limit,
      }),
    ]);

    return {
      items: articles.map(toArticleListItem),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async listFeatured(category?: string) {
    const cacheKey = `featured:${category ?? "all"}`;
    const cached = this.featuredCache.get(cacheKey);
    if (cached) return cached;

    const items = await this.listFeaturedUncached(category);
    this.featuredCache.set(cacheKey, items);
    return items;
  }

  private async listFeaturedUncached(category?: string) {
    // published + isFeatured; category → yalnız həmin rubrika (navbar hero).
    const articles = await queryPublishedListRows(this.prisma, {
      where: category
        ? Prisma.sql`a.is_featured = true AND a.category_slug = ${category}`
        : Prisma.sql`a.is_featured = true`,
      orderBy: Prisma.sql`a.featured_order ASC, a.published_at DESC`,
      limit: 10,
    });

    return articles.map(toArticleListItem);
  }

  async getBySlugPublic(slug: string) {
    const cacheKey = `article:${slug}`;
    const cached = this.articleCache.get(cacheKey);
    if (cached) return cached;

    const detail = await this.getBySlugPublicUncached(slug);
    this.articleCache.set(cacheKey, detail);
    return detail;
  }

  private async getBySlugPublicUncached(slug: string) {
    const article = await this.prisma.article.findFirst({
      where: { slug, status: ArticleStatus.published },
    });

    if (!article) {
      throw new NotFoundException("Article not found");
    }

    return toArticleDetail(article);
  }

  async getRelated(slug: string, limit = 6) {
    const cacheKey = `related:${slug}:${limit}`;
    const cached = this.relatedCache.get(cacheKey);
    if (cached) return cached;

    const items = await this.getRelatedUncached(slug, limit);
    this.relatedCache.set(cacheKey, items);
    return items;
  }

  private async getRelatedUncached(slug: string, limit = 6) {
    const current = await this.prisma.article.findFirst({
      where: { slug, status: ArticleStatus.published },
      select: { id: true, categorySlug: true },
    });

    if (!current) {
      throw new NotFoundException("Article not found");
    }

    const sameCategory = await queryPublishedListRows(this.prisma, {
      where: Prisma.sql`a.id <> ${current.id} AND a.category_slug = ${current.categorySlug}`,
      orderBy: LATEST_FIRST,
      limit,
    });

    const otherCategories =
      sameCategory.length < limit
        ? await queryPublishedListRows(this.prisma, {
            where: Prisma.sql`a.id <> ${current.id} AND a.category_slug <> ${current.categorySlug}`,
            orderBy: LATEST_FIRST,
            limit: limit - sameCategory.length,
          })
        : [];

    return [...sameCategory, ...otherCategories].map(toArticleListItem);
  }

  async incrementViews(
    slug: string,
    ip: string,
    userAgent: string,
  ): Promise<void> {
    const readerKey = `${slug}|${ip}|${userAgent}`;
    // User-Agent dəyişdirməklə sayğacı şişirtməyin qarşısı: IP üzrə ümumi limit
    const ipKey = `${slug}|${ip}`;

    // DB-dən əvvəl sinxron qeyd: paralel sorğular limiti keçə bilməsin
    if (
      this.readerViewWindow.hit(readerKey) > 1 ||
      this.ipViewWindow.hit(ipKey) > this.maxViewsPerIpPerMinute
    ) {
      return;
    }

    const result = await this.prisma.article.updateMany({
      where: { slug, status: ArticleStatus.published },
      data: { viewCount: { increment: 1 } },
    });

    if (result.count === 0) {
      throw new NotFoundException("Article not found");
    }

    await incrementDailyViews(this.prisma, 1);
  }

  private clearPublicCaches() {
    this.featuredCache.clear();
    this.listCache.clear();
    this.articleCache.clear();
    this.relatedCache.clear();
  }

  async listAdmin(
    page = 1,
    limit = 20,
    sort: AdminArticleSort = DEFAULT_ADMIN_ARTICLE_SORT,
  ) {
    const take = Math.min(Math.max(limit, 1), 100);
    const skip = (page - 1) * take;

    const [total, articles] = await this.prisma.withRetry(() =>
      Promise.all([
        this.prisma.article.count(),
        this.prisma.article.findMany({
          orderBy: ADMIN_SORT_ORDER_BY[sort],
          skip,
          take,
        }),
      ]),
    );

    return {
      items: articles.map(toAdminArticle),
      page,
      limit: take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
    };
  }

  async searchPublic(q: string, page = 1, limit = 20) {
    const { articles, total, limit: take } = await searchArticles(this.prisma, {
      q,
      page,
      limit,
      status: ArticleStatus.published,
    });

    return {
      items: articles.map(toArticleListItem),
      page,
      limit: take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
      query: q.trim(),
    };
  }

  async searchAdmin(
    q: string,
    page = 1,
    limit = 50,
    status?: ArticleStatus,
    sort: AdminArticleSort = DEFAULT_ADMIN_ARTICLE_SORT,
  ) {
    const { articles, total, limit: take } = await searchArticlesAdmin(
      this.prisma,
      { q, page, limit, status, orderBy: ADMIN_SORT_SQL[sort] },
    );

    return {
      items: articles.map(toAdminArticle),
      page,
      limit: take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
      query: q.trim(),
    };
  }

  async getAdmin(id: string) {
    const article = await this.prisma.withRetry(() =>
      this.prisma.article.findUnique({ where: { id } }),
    );

    if (!article) {
      throw new NotFoundException("Article not found");
    }

    return toAdminArticle(article);
  }

  async create(dto: CreateArticleDto, userId: string) {
    assertAzLocale(dto.translations);
    await this.categoriesService.ensureExists(dto.category);
    const azTitle =
      dto.translations.find((t) => t.locale === "az")?.title ?? "";
    const baseSlug =
      this.buildSlug(dto.slug?.trim() || azTitle || "article") || "article";

    for (let attempt = 0; attempt < 15; attempt++) {
      const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;

      try {
        return await this.prisma.withRetry(() =>
          this.persistNewArticle(slug, dto, userId),
        );
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          continue;
        }
        throw error;
      }
    }

    throw new ConflictException("Slug already exists");
  }

  private async persistNewArticle(
    slug: string,
    dto: CreateArticleDto,
    userId: string,
  ) {
    const status = dto.status ?? ArticleStatus.draft;
    const publishedAt = this.resolvePublishedAt(
      status,
      dto.scheduledPublishAt,
    );
    const content = translationsToContent(dto.translations);

    const article = await this.prisma.article.create({
      data: {
        slug,
        categorySlug: dto.category,
        status,
        isFeatured: dto.isFeatured ?? false,
        featuredOrder: dto.featuredOrder,
        coverImageUrl: normalizeStoredMediaUrl(dto.coverImageUrl),
        publishedAt,
        createdById: userId,
        content: contentToPrismaJson(content),
      },
    });

    this.clearPublicCaches();
    return this.getAdmin(article.id);
  }

  async update(id: string, dto: UpdateArticleDto) {
    const existing = await this.prisma.article.findUnique({ where: { id } });

    if (!existing) {
      throw new NotFoundException("Article not found");
    }

    if (dto.category !== undefined) {
      await this.categoriesService.ensureExists(dto.category);
    }

    const slug =
      dto.slug !== undefined
        ? this.buildSlug(dto.slug.trim()) || existing.slug
        : undefined;

    const status = dto.status ?? existing.status;
    const publishNow = dto.publishNow === true;
    const publishedAt = this.resolvePublishedAtForUpdate(
      status,
      publishNow,
      existing.publishedAt,
      dto.scheduledPublishAt,
    );

    let contentUpdate: Prisma.InputJsonValue | undefined;
    if (dto.translations?.length) {
      assertAzLocale(dto.translations);
      contentUpdate = contentToPrismaJson(translationsToContent(dto.translations));
    }

    try {
      await this.prisma.withRetry(async () => {
        await this.prisma.article.update({
          where: { id },
          data: {
            ...(slug !== undefined ? { slug } : {}),
            ...(dto.category !== undefined ? { categorySlug: dto.category } : {}),
            ...(dto.status !== undefined ? { status: dto.status } : {}),
            ...(dto.isFeatured !== undefined
              ? { isFeatured: dto.isFeatured }
              : {}),
            ...(dto.featuredOrder !== undefined
              ? { featuredOrder: dto.featuredOrder }
              : {}),
            ...(dto.coverImageUrl !== undefined
              ? {
                  coverImageUrl: normalizeStoredMediaUrl(dto.coverImageUrl) ?? null,
                }
              : {}),
            ...(contentUpdate !== undefined ? { content: contentUpdate } : {}),
            publishedAt,
          },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Slug already exists");
      }
      throw error;
    }

    this.clearPublicCaches();
    return this.getAdmin(id);
  }

  async setBonusViews(id: string, bonusViews: number) {
    try {
      await this.prisma.article.update({
        where: { id },
        data: { bonusViews },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        throw new NotFoundException("Article not found");
      }
      throw error;
    }

    this.clearPublicCaches();
    return this.getAdmin(id);
  }

  async remove(id: string) {
    await this.getAdmin(id);
    await this.prisma.article.delete({ where: { id } });
    this.clearPublicCaches();
    return { deleted: true };
  }

  async publishDueScheduledArticles(): Promise<number> {
    const now = new Date();
    const result = await this.prisma.article.updateMany({
      where: {
        status: ArticleStatus.scheduled,
        publishedAt: { lte: now },
      },
      data: { status: ArticleStatus.published },
    });

    if (result.count > 0) {
      this.clearPublicCaches();
    }

    return result.count;
  }

  /** Create: dərc → indi; planlaşdırma → gələcək Bakı vaxtı. */
  private resolvePublishedAt(
    status: ArticleStatus,
    scheduledPublishAt?: string,
  ): Date | null {
    if (status === ArticleStatus.scheduled) {
      return this.requireFutureBakuSchedule(scheduledPublishAt);
    }
    if (status === ArticleStatus.published) {
      return new Date();
    }
    return null;
  }

  /** Update: status dəyişikliyinə görə publishedAt yenilənir. */
  private resolvePublishedAtForUpdate(
    status: ArticleStatus,
    publishNow: boolean,
    existingPublishedAt: Date | null,
    scheduledPublishAt?: string,
  ): Date | null {
    if (status === ArticleStatus.scheduled) {
      if (scheduledPublishAt) {
        return this.requireFutureBakuSchedule(scheduledPublishAt);
      }
      if (existingPublishedAt) {
        return existingPublishedAt;
      }
      throw new BadRequestException(
        "Planlaşdırma statusu üçün tarix və saat seçilməlidir",
      );
    }

    if (status === ArticleStatus.published) {
      if (publishNow) return new Date();
      // Gələcək tarix (əvvəl planlaşdırılıb sonra qaralama/arxivə keçirilmiş xəbər) dərc anında indiyə çəkilir
      if (existingPublishedAt && existingPublishedAt.getTime() > Date.now()) {
        return new Date();
      }
      return existingPublishedAt ?? new Date();
    }

    // draft/archived: köhnə dərc tarixini saxla ki, yenidən dərc olunanda itməsin
    return existingPublishedAt;
  }

  private requireFutureBakuSchedule(scheduledPublishAt?: string): Date {
    if (!scheduledPublishAt?.trim()) {
      throw new BadRequestException(
        "Planlaşdırma statusu üçün tarix və saat seçilməlidir",
      );
    }

    const at = parseBakuDatetimeLocal(scheduledPublishAt);
    if (!at) {
      throw new BadRequestException(
        "Planlaşdırma tarixi düzgün deyil (Bakı vaxtı, YYYY-MM-DDTHH:mm)",
      );
    }

    if (at.getTime() <= Date.now()) {
      throw new BadRequestException(
        "Planlaşdırma vaxtı gələcək olmalıdır (Bakı vaxtı)",
      );
    }

    return at;
  }

  private buildSlug(source: string): string {
    return slugify(source, { lower: true, strict: true, locale: "az" });
  }

}
