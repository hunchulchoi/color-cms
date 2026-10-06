import {
  type MigrateUpArgs,
  type MigrateDownArgs,
  sql,
} from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN CREATE TYPE "public"."enum_site_settings_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__site_settings_v_version_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar DEFAULT '색의 기록',
  	"sub_name" varchar DEFAULT 'COLOR ARCHIVE',
  	"logo_id" integer,
  	"logo_alt" varchar DEFAULT '색의 기록',
  	"description" varchar DEFAULT '컬러와 문화의 이야기를 담는 공간',
  	"tagline" varchar DEFAULT '당신의 일상에, 새로운 색의 시선.',
  	"seo_meta_title" varchar DEFAULT '',
  	"seo_meta_description" varchar DEFAULT '',
  	"seo_og_image_id" integer,
  	"theme_background_color" varchar DEFAULT '#F7F6F2',
  	"theme_text_color" varchar DEFAULT '#292D28',
  	"theme_accent_color" varchar DEFAULT '#465A42',
  	"_status" "enum_site_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE IF NOT EXISTS "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_site_name" varchar DEFAULT '색의 기록',
  	"version_sub_name" varchar DEFAULT 'COLOR ARCHIVE',
  	"version_logo_id" integer,
  	"version_logo_alt" varchar DEFAULT '색의 기록',
  	"version_description" varchar DEFAULT '컬러와 문화의 이야기를 담는 공간',
  	"version_tagline" varchar DEFAULT '당신의 일상에, 새로운 색의 시선.',
  	"version_seo_meta_title" varchar DEFAULT '',
  	"version_seo_meta_description" varchar DEFAULT '',
  	"version_seo_og_image_id" integer,
  	"version_theme_background_color" varchar DEFAULT '#F7F6F2',
  	"version_theme_text_color" varchar DEFAULT '#292D28',
  	"version_theme_accent_color" varchar DEFAULT '#465A42',
  	"version__status" "enum__site_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  DO $$ BEGIN ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX IF NOT EXISTS "site_settings_seo_seo_og_image_idx" ON "site_settings" USING btree ("seo_og_image_id");
  CREATE INDEX IF NOT EXISTS "site_settings__status_idx" ON "site_settings" USING btree ("_status");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_version_version_logo_idx" ON "_site_settings_v" USING btree ("version_logo_id");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_version_seo_version_seo_og_image_idx" ON "_site_settings_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_version_version__status_idx" ON "_site_settings_v" USING btree ("version__status");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_site_settings_v_latest_idx" ON "_site_settings_v" USING btree ("latest");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TYPE "public"."enum_site_settings_status";
  DROP TYPE "public"."enum__site_settings_v_version_status";`)
}
