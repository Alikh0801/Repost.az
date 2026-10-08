-- Admin paneldən əl ilə əlavə olunan oxunuşlar (real oxunuşlardan ayrı)
ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "bonus_views" INTEGER NOT NULL DEFAULT 0;

-- Mövcud xəbərlərə ilkin təsadüfi say (0–1000)
UPDATE "articles" SET "bonus_views" = floor(random() * 1001)::int WHERE "bonus_views" = 0;
