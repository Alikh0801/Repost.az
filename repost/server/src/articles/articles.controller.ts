import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { HttpCache, NoStore } from "../common/http-cache.decorator";
import { ArticlesService } from "./articles.service";
import { FeaturedArticlesQuery } from "./dto/featured-articles.query";
import { ListArticlesQuery } from "./dto/list-articles.query";
import { SearchArticlesQuery } from "./dto/search-articles.query";

const NON_READER_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|curl|wget|python|axios|node-fetch|go-http|okhttp|java\//i;

@ApiTags("articles")
@Controller("articles")
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @HttpCache(30, 60)
  list(@Query() query: ListArticlesQuery) {
    return this.articlesService.listPublic(
      query.category,
      query.page,
      query.limit,
    );
  }

  @Get("featured")
  @HttpCache(30, 60)
  featured(@Query() query: FeaturedArticlesQuery) {
    return this.articlesService.listFeatured(query.category);
  }

  @Get("search")
  @HttpCache(20, 40)
  search(@Query() query: SearchArticlesQuery) {
    return this.articlesService.searchPublic(
      query.q,
      query.page,
      query.limit,
    );
  }

  @Get(":slug/related")
  @HttpCache(60, 120)
  related(@Param("slug") slug: string) {
    return this.articlesService.getRelated(slug);
  }

  @Post(":slug/views")
  @NoStore()
  incrementViews(@Param("slug") slug: string, @Req() req: Request) {
    const userAgent = req.get("user-agent")?.trim() ?? "";
    if (!userAgent || NON_READER_UA.test(userAgent)) {
      return this.articlesService.getViewCount(slug);
    }

    const ip = req.ip || req.socket.remoteAddress || "unknown";
    // CGNAT arxasında eyni IP-ni paylaşan fərqli oxucuları ayırmaq üçün UA da açara daxildir
    return this.articlesService.incrementViews(slug, `${ip}|${userAgent}`);
  }

  @Get(":slug")
  @HttpCache(45, 90)
  getOne(@Param("slug") slug: string) {
    return this.articlesService.getBySlugPublic(slug);
  }
}
