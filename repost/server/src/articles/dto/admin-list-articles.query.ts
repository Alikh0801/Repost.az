import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, Max, Min } from "class-validator";
import {
  ADMIN_ARTICLE_SORTS,
  DEFAULT_ADMIN_ARTICLE_SORT,
  type AdminArticleSort,
} from "../admin-article-sort";

export class AdminListArticlesQuery {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({
    enum: ADMIN_ARTICLE_SORTS,
    default: DEFAULT_ADMIN_ARTICLE_SORT,
  })
  @IsOptional()
  @IsIn(ADMIN_ARTICLE_SORTS)
  sort: AdminArticleSort = DEFAULT_ADMIN_ARTICLE_SORT;
}
