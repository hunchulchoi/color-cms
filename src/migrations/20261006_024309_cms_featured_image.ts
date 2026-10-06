import {
  type MigrateUpArgs,
  type MigrateDownArgs,
  sql,
} from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "featured_image_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_featured_image_id" integer;
  DO $$ BEGIN ALTER TABLE "pages" ADD CONSTRAINT "pages_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "pages_featured_image_idx" ON "pages" USING btree ("featured_image_id");
  CREATE INDEX IF NOT EXISTS "_pages_v_version_version_featured_image_idx" ON "_pages_v" USING btree ("version_featured_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP CONSTRAINT "pages_featured_image_id_media_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_featured_image_id_media_id_fk";
  
  DROP INDEX "pages_featured_image_idx";
  DROP INDEX "_pages_v_version_version_featured_image_idx";
  ALTER TABLE "pages" DROP COLUMN "featured_image_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_featured_image_id";`)
}
