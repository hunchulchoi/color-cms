import {
  type MigrateUpArgs,
  type MigrateDownArgs,
  sql,
} from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_pages_page_type" AS ENUM('system', 'page', 'post'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_pages_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__pages_v_version_page_type" AS ENUM('system', 'page', 'post'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__pages_v_version_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "post_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "page_type" "enum_pages_page_type";
  ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "system_key" "enum_pages_system_key";
  ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "post_category_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_page_type" "enum__pages_v_version_page_type";
  ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_system_key" "enum__pages_v_version_system_key";
  ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_post_category_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "post_categories_id" integer;
  CREATE UNIQUE INDEX IF NOT EXISTS "post_categories_title_idx" ON "post_categories" USING btree ("title");

  -- Classify nullable legacy fields before assigning defaults for new content.
  UPDATE "pages" SET "page_type" = CASE WHEN "category" IN ('안내', '아카이브 소개')
    THEN 'page'::"enum_pages_page_type" ELSE 'post'::"enum_pages_page_type" END WHERE "page_type" IS NULL;
  UPDATE "_pages_v" SET "version_page_type" = CASE WHEN "version_category" IN ('안내', '아카이브 소개')
    THEN 'page'::"enum__pages_v_version_page_type" ELSE 'post'::"enum__pages_v_version_page_type" END WHERE "version_page_type" IS NULL;
  WITH names AS (
    SELECT "category" AS title FROM "pages" WHERE "page_type" = 'post' AND "post_category_id" IS NULL AND "category" IS NOT NULL AND "category" <> ''
    UNION
    SELECT "version_category" AS title FROM "_pages_v" WHERE "version_page_type" = 'post' AND "version_post_category_id" IS NULL AND "version_category" IS NOT NULL AND "version_category" <> ''
  ) INSERT INTO "post_categories" ("title", "slug") SELECT title, 'category-' || md5(title) FROM names ON CONFLICT ("title") DO NOTHING;
  UPDATE "pages" p SET "post_category_id" = c."id" FROM "post_categories" c
    WHERE p."page_type" = 'post' AND p."post_category_id" IS NULL AND p."category" = c."title";
  UPDATE "_pages_v" v SET "version_post_category_id" = c."id" FROM "post_categories" c
    WHERE v."version_page_type" = 'post' AND v."version_post_category_id" IS NULL AND v."version_category" = c."title";
  ALTER TABLE "pages" ALTER COLUMN "page_type" SET DEFAULT 'page';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_type" SET DEFAULT 'page';
  CREATE UNIQUE INDEX IF NOT EXISTS "post_categories_slug_idx" ON "post_categories" USING btree ("slug");
  CREATE INDEX IF NOT EXISTS "post_categories_updated_at_idx" ON "post_categories" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "post_categories_created_at_idx" ON "post_categories" USING btree ("created_at");
  DO $$ BEGIN ALTER TABLE "pages" ADD CONSTRAINT "pages_post_category_id_post_categories_id_fk" FOREIGN KEY ("post_category_id") REFERENCES "public"."post_categories"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_post_category_id_post_categories_id_fk" FOREIGN KEY ("version_post_category_id") REFERENCES "public"."post_categories"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_post_categories_fk" FOREIGN KEY ("post_categories_id") REFERENCES "public"."post_categories"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "pages_page_type_idx" ON "pages" USING btree ("page_type");
  CREATE UNIQUE INDEX IF NOT EXISTS "pages_system_key_idx" ON "pages" USING btree ("system_key");
  CREATE INDEX IF NOT EXISTS "pages_post_category_idx" ON "pages" USING btree ("post_category_id");
  CREATE INDEX IF NOT EXISTS "_pages_v_version_version_page_type_idx" ON "_pages_v" USING btree ("version_page_type");
  CREATE INDEX IF NOT EXISTS "_pages_v_version_version_system_key_idx" ON "_pages_v" USING btree ("version_system_key");
  CREATE INDEX IF NOT EXISTS "_pages_v_version_version_post_category_idx" ON "_pages_v" USING btree ("version_post_category_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_post_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("post_categories_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Preserve existing content, URLs, legacy categories and version snapshots.
  await db.execute(sql`
    ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "pages_post_category_id_post_categories_id_fk";
    ALTER TABLE "_pages_v" DROP CONSTRAINT IF EXISTS "_pages_v_version_post_category_id_post_categories_id_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_post_categories_fk";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "page_type";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "system_key";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "post_category_id";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_page_type";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_system_key";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_post_category_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "post_categories_id";
    DROP TABLE IF EXISTS "post_categories";
    DROP TYPE IF EXISTS "enum_pages_page_type";
    DROP TYPE IF EXISTS "enum_pages_system_key";
    DROP TYPE IF EXISTS "enum__pages_v_version_page_type";
    DROP TYPE IF EXISTS "enum__pages_v_version_system_key";
  `)
}
