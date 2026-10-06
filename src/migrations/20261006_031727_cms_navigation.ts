import {
  type MigrateUpArgs,
  type MigrateDownArgs,
  sql,
} from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN CREATE TYPE "public"."enum_navigation_items_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_navigation_items_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_navigation_cta_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_navigation_cta_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_navigation_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__navigation_v_version_items_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__navigation_v_version_items_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__navigation_v_version_cta_target_type" AS ENUM('system', 'page', 'external'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__navigation_v_version_cta_system_key" AS ENUM('home', 'dictionary', 'my-color', 'gallery', 'stories'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum__navigation_v_version_status" AS ENUM('draft', 'published'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "navigation_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum_navigation_items_target_type" DEFAULT 'system',
  	"system_key" "enum_navigation_items_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false
  );
  
  CREATE TABLE IF NOT EXISTS "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_label" varchar,
  	"cta_visible" boolean DEFAULT true,
  	"cta_target_type" "enum_navigation_cta_target_type" DEFAULT 'system',
  	"cta_system_key" "enum_navigation_cta_system_key",
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_new_tab" boolean DEFAULT false,
  	"_status" "enum_navigation_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE IF NOT EXISTS "_navigation_v_version_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"visible" boolean DEFAULT true,
  	"target_type" "enum__navigation_v_version_items_target_type" DEFAULT 'system',
  	"system_key" "enum__navigation_v_version_items_system_key",
  	"page_id" integer,
  	"url" varchar,
  	"new_tab" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "_navigation_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_cta_label" varchar,
  	"version_cta_visible" boolean DEFAULT true,
  	"version_cta_target_type" "enum__navigation_v_version_cta_target_type" DEFAULT 'system',
  	"version_cta_system_key" "enum__navigation_v_version_cta_system_key",
  	"version_cta_page_id" integer,
  	"version_cta_url" varchar,
  	"version_cta_new_tab" boolean DEFAULT false,
  	"version__status" "enum__navigation_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  DO $$ BEGIN ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "navigation" ADD CONSTRAINT "navigation_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_navigation_v_version_items" ADD CONSTRAINT "_navigation_v_version_items_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_navigation_v_version_items" ADD CONSTRAINT "_navigation_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_navigation_v" ADD CONSTRAINT "_navigation_v_version_cta_page_id_pages_id_fk" FOREIGN KEY ("version_cta_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "navigation_items_order_idx" ON "navigation_items" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "navigation_items_parent_id_idx" ON "navigation_items" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "navigation_items_page_idx" ON "navigation_items" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "navigation_cta_cta_page_idx" ON "navigation" USING btree ("cta_page_id");
  CREATE INDEX IF NOT EXISTS "navigation__status_idx" ON "navigation" USING btree ("_status");
  CREATE INDEX IF NOT EXISTS "_navigation_v_version_items_order_idx" ON "_navigation_v_version_items" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_navigation_v_version_items_parent_id_idx" ON "_navigation_v_version_items" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_navigation_v_version_items_page_idx" ON "_navigation_v_version_items" USING btree ("page_id");
  CREATE INDEX IF NOT EXISTS "_navigation_v_version_cta_version_cta_page_idx" ON "_navigation_v" USING btree ("version_cta_page_id");
  CREATE INDEX IF NOT EXISTS "_navigation_v_version_version__status_idx" ON "_navigation_v" USING btree ("version__status");
  CREATE INDEX IF NOT EXISTS "_navigation_v_created_at_idx" ON "_navigation_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_navigation_v_updated_at_idx" ON "_navigation_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_navigation_v_latest_idx" ON "_navigation_v" USING btree ("latest");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "navigation_items" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "_navigation_v_version_items" CASCADE;
  DROP TABLE "_navigation_v" CASCADE;
  DROP TYPE "public"."enum_navigation_items_target_type";
  DROP TYPE "public"."enum_navigation_items_system_key";
  DROP TYPE "public"."enum_navigation_cta_target_type";
  DROP TYPE "public"."enum_navigation_cta_system_key";
  DROP TYPE "public"."enum_navigation_status";
  DROP TYPE "public"."enum__navigation_v_version_items_target_type";
  DROP TYPE "public"."enum__navigation_v_version_items_system_key";
  DROP TYPE "public"."enum__navigation_v_version_cta_target_type";
  DROP TYPE "public"."enum__navigation_v_version_cta_system_key";
  DROP TYPE "public"."enum__navigation_v_version_status";`)
}
