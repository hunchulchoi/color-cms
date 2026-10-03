import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "visual_content" jsonb;
  ALTER TABLE "_pages_v" ADD COLUMN "version_visual_content" jsonb;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "visual_content";
  ALTER TABLE "_pages_v" DROP COLUMN "version_visual_content";`)
}
