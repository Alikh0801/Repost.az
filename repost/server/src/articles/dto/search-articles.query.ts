import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArticleStatus } from "@prisma/client";
import { Type } from "class-transformer";
import {
  ADMIN_ARTICLE_SORTS,
  DEFAULT_ADMIN_ARTICLE_SORT,
  type AdminArticleSort,
} from "../admin-article-sort";
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

export class SearchArticlesQuery {
  @ApiProperty({ example: "bakı" })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  q!: string;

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
  @Max(50)
  limit = 20;
}

export class AdminSearchArticlesQuery extends SearchArticlesQuery {
  @ApiPropertyOptional({ enum: ArticleStatus })
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @ApiPropertyOptional({
    enum: ADMIN_ARTICLE_SORTS,
    default: DEFAULT_ADMIN_ARTICLE_SORT,
  })
  @IsOptional()
  @IsIn(ADMIN_ARTICLE_SORTS)
  sort: AdminArticleSort = DEFAULT_ADMIN_ARTICLE_SORT;
}
