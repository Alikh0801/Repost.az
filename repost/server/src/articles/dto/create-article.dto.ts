import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArticleStatus } from "@prisma/client";
import { Transform, Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { ArticleTranslationDto } from "./article-translation.dto";

export class CreateArticleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  )
  @IsString()
  @MinLength(3)
  slug?: string;

  @ApiProperty({ example: "politics" })
  @IsString()
  @MinLength(2)
  category!: string;

  @ApiPropertyOptional({ enum: ArticleStatus, default: ArticleStatus.draft })
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  featuredOrder?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  )
  @IsString()
  coverImageUrl?: string | null;

  /** Yalnız update üçün: true olarsa dərc vaxtını indi et. */
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  publishNow?: boolean;

  /** Status `scheduled` olduqda: Bakı vaxtı ilə `YYYY-MM-DDTHH:mm` */
  @ApiPropertyOptional({ example: "2026-05-30T14:30" })
  @ValidateIf((dto: CreateArticleDto) => dto.status === ArticleStatus.scheduled)
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, {
    message: "scheduledPublishAt YYYY-MM-DDTHH:mm formatında olmalıdır (Bakı vaxtı)",
  })
  scheduledPublishAt?: string;

  @ApiProperty({ type: [ArticleTranslationDto], minItems: 1, maxItems: 2 })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ArticleTranslationDto)
  translations!: ArticleTranslationDto[];
}
