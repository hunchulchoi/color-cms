import {
  type MigrateUpArgs,
  type MigrateDownArgs,
  sql,
} from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_extra_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_extra_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_bottom_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_bottom_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_footer_settings_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_extra_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_extra_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_bottom_links_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_bottom_links_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__footer_settings_v_version_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "footer_settings_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum_footer_settings_links_target_type" DEFAULT 'system',
  	"system_key" "enum_footer_settings_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false
  );
  
  CREATE TABLE IF NOT EXISTS "footer_settings_extra_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum_footer_settings_extra_links_target_type" DEFAULT 'system',
  	"system_key" "enum_footer_settings_extra_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false
  );
  
  CREATE TABLE IF NOT EXISTS "footer_settings_bottom_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum_footer_settings_bottom_links_target_type" DEFAULT 'system',
  	"system_key" "enum_footer_settings_bottom_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false
  );
  
  CREATE TABLE IF NOT EXISTS "footer_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"description" varchar DEFAULT '',
  	"copyright_text" varchar DEFAULT '© {year} {subName}',
  	"bottom_text" varchar DEFAULT 'Made of moments, collected in color.',
  	"show_admin_link" boolean DEFAULT true,
  	"show_demo_login" boolean DEFAULT false,
  	"_status" "enum_footer_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE IF NOT EXISTS "_footer_settings_v_version_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum__footer_settings_v_version_links_target_type" DEFAULT 'system',
  	"system_key" "enum__footer_settings_v_version_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "_footer_settings_v_version_extra_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum__footer_settings_v_version_extra_links_target_type" DEFAULT 'system',
  	"system_key" "enum__footer_settings_v_version_extra_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "_footer_settings_v_version_bottom_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum__footer_settings_v_version_bottom_links_target_type" DEFAULT 'system',
  	"system_key" "enum__footer_settings_v_version_bottom_links_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "_footer_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_description" varchar DEFAULT '',
  	"version_copyright_text" varchar DEFAULT '© {year} {subName}',
  	"version_bottom_text" varchar DEFAULT 'Made of moments, collected in color.',
  	"version_show_admin_link" boolean DEFAULT true,
  	"version_show_demo_login" boolean DEFAULT false,
  	"version__status" "enum__footer_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  DO $$ BEGIN ALTER TABLE "footer_settings_links" ADD CONSTRAINT "footer_settings_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "footer_settings_links" ADD CONSTRAINT "footer_settings_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_settings"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "footer_settings_extra_links" ADD CONSTRAINT "footer_settings_extra_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "footer_settings_extra_links" ADD CONSTRAINT "footer_settings_extra_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_settings"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "footer_settings_bottom_links" ADD CONSTRAINT "footer_settings_bottom_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "footer_settings_bottom_links" ADD CONSTRAINT "footer_settings_bottom_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_settings"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_links" ADD CONSTRAINT "_footer_settings_v_version_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_links" ADD CONSTRAINT "_footer_settings_v_version_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_footer_settings_v"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_extra_links" ADD CONSTRAINT "_footer_settings_v_version_extra_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_extra_links" ADD CONSTRAINT "_footer_settings_v_version_extra_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_footer_settings_v"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_bottom_links" ADD CONSTRAINT "_footer_settings_v_version_bottom_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_footer_settings_v_version_bottom_links" ADD CONSTRAINT "_footer_settings_v_version_bottom_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_footer_settings_v"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "footer_settings_links_order_idx" ON "footer_settings_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "footer_settings_links_parent_id_idx" ON "footer_settings_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "footer_settings_links_page_idx" ON "footer_settings_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "footer_settings_extra_links_order_idx" ON "footer_settings_extra_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "footer_settings_extra_links_parent_id_idx" ON "footer_settings_extra_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "footer_settings_extra_links_page_idx" ON "footer_settings_extra_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "footer_settings_bottom_links_order_idx" ON "footer_settings_bottom_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "footer_settings_bottom_links_parent_id_idx" ON "footer_settings_bottom_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "footer_settings_bottom_links_page_idx" ON "footer_settings_bottom_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "footer_settings__status_idx" ON "footer_settings" USING btree ("_status");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_links_order_idx" ON "_footer_settings_v_version_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_links_parent_id_idx" ON "_footer_settings_v_version_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_links_page_idx" ON "_footer_settings_v_version_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_extra_links_order_idx" ON "_footer_settings_v_version_extra_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_extra_links_parent_id_idx" ON "_footer_settings_v_version_extra_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_extra_links_page_idx" ON "_footer_settings_v_version_extra_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_bottom_links_order_idx" ON "_footer_settings_v_version_bottom_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_bottom_links_parent_id_idx" ON "_footer_settings_v_version_bottom_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_bottom_links_page_idx" ON "_footer_settings_v_version_bottom_links" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_version_version__status_idx" ON "_footer_settings_v" USING btree ("version__status");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_created_at_idx" ON "_footer_settings_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_updated_at_idx" ON "_footer_settings_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_footer_settings_v_latest_idx" ON "_footer_settings_v" USING btree ("latest");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "footer_settings_links" CASCADE;
  DROP TABLE "footer_settings_extra_links" CASCADE;
  DROP TABLE "footer_settings_bottom_links" CASCADE;
  DROP TABLE "footer_settings" CASCADE;
  DROP TABLE "_footer_settings_v_version_links" CASCADE;
  DROP TABLE "_footer_settings_v_version_extra_links" CASCADE;
  DROP TABLE "_footer_settings_v_version_bottom_links" CASCADE;
  DROP TABLE "_footer_settings_v" CASCADE;
  DROP TYPE "public"."enum_footer_settings_links_target_type";
  DROP TYPE "public"."enum_footer_settings_links_system_key";
  DROP TYPE "public"."enum_footer_settings_extra_links_target_type";
  DROP TYPE "public"."enum_footer_settings_extra_links_system_key";
  DROP TYPE "public"."enum_footer_settings_bottom_links_target_type";
  DROP TYPE "public"."enum_footer_settings_bottom_links_system_key";
  DROP TYPE "public"."enum_footer_settings_status";
  DROP TYPE "public"."enum__footer_settings_v_version_links_target_type";
  DROP TYPE "public"."enum__footer_settings_v_version_links_system_key";
  DROP TYPE "public"."enum__footer_settings_v_version_extra_links_target_type";
  DROP TYPE "public"."enum__footer_settings_v_version_extra_links_system_key";
  DROP TYPE "public"."enum__footer_settings_v_version_bottom_links_target_type";
  DROP TYPE "public"."enum__footer_settings_v_version_bottom_links_system_key";
  DROP TYPE "public"."enum__footer_settings_v_version_status";`)
}
