export type CategoryId = string;

export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";

export type Locale = "az" | "ru";

export type AdminArticleSort =
  | "created_desc"
  | "created_asc"
  | "published_desc"
  | "published_asc";

export type ArticleTranslation = {
  locale: Locale;
  title: string;
  summary: string;
  body: string[];
  imageAlt: string;
};

export type AdminArticle = {
  id: string;
  slug: string;
  category: CategoryId;
  status: ArticleStatus;
  isFeatured: boolean;
  featuredOrder: number | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
  /** Real oxucular */
  viewCount: number;
  /** Admin paneldən əl ilə əlavə olunan oxunuş */
  bonusViews?: number;
  createdAt: string;
  updatedAt: string;
  translations: ArticleTranslation[];
};

export type ArticleFormPayload = {
  slug?: string;
  category: CategoryId;
  status?: ArticleStatus;
  isFeatured?: boolean;
  featuredOrder?: number | null;
  coverImageUrl?: string | null;
  publishNow?: boolean;
  /** Bakı vaxtı: YYYY-MM-DDTHH:mm */
  scheduledPublishAt?: string;
  translations: ArticleTranslation[];
};
