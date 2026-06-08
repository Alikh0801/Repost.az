ALTER TYPE "ArticleStatus" ADD VALUE IF NOT EXISTS 'scheduled';

CREATE INDEX IF NOT EXISTS "articles_status_published_at_idx"
  ON "articles" ("status", "published_at");
