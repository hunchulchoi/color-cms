import assert from 'node:assert/strict'
import { getPayload, createLocalReq } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import config from '../src/payload.config'
import * as initial from '../src/migrations/20261003_094638_init'
import * as visual from '../src/migrations/20261003_130952_visual_page_editor'
import * as migration from '../src/migrations/20261006_023152_cms_page_types'
import { pageCategoryTitle, pagePublicPath } from '../src/lib/page-model'

const target = new URL(process.env.DATABASE_URL!)
assert.equal(
  target.pathname,
  '/color_cms_test',
  'Use a dedicated test database',
)
assert.ok(
  ['localhost', '127.0.0.1', 'color-cms-cms-test-db'].includes(target.hostname),
  'Use a local test server',
)
assert.equal(process.env.PAYLOAD_DB_PUSH, 'false')
const payload = await getPayload({ config })
const req = await createLocalReq(
  { context: { disableRevalidation: true } },
  payload,
)
const args = { db: payload.db.drizzle, payload, req }
const query = (statement: string) =>
  payload.db.drizzle.execute(sql.raw(statement))
const legacySnapshot = async () => {
  const pages = await query(
    "SELECT to_jsonb(p) - 'page_type' - 'system_key' - 'post_category_id' AS doc FROM pages p ORDER BY id",
  )
  const versions = await query(
    "SELECT to_jsonb(v) - 'version_page_type' - 'version_system_key' - 'version_post_category_id' AS doc FROM _pages_v v ORDER BY id",
  )
  return { pages: pages.rows, versions: versions.rows }
}

try {
  // The assertion prevents this setup from ever touching a populated database.
  const exists = await query("SELECT to_regclass('public.pages') AS name")
  assert.equal(exists.rows[0].name, null, 'Start with an empty test database')
  await initial.up(args)
  await visual.up(args)
  await query(`
    INSERT INTO pages (id, title, slug, layout_type, category, _status, visual_content) VALUES
      (1, '기존 소개', 'legacy-about', 'layout-hero-grid', '아카이브 소개', 'published', null),
      (2, '기존 안내', 'legacy-guide', 'layout-hero-grid', '안내', 'published', null),
      (3, '기존 공개 이야기', 'legacy-story', 'layout-split-article', '문화', 'published', '{"root":{"props":{"title":"이전 제목"}},"content":[]}'),
      (4, '기존 초안 이야기', 'legacy-draft', 'layout-split-article', '문화', 'draft', null),
      (5, '분류 없는 이야기', 'legacy-uncategorized', 'layout-hero-grid', null, 'published', null);
    INSERT INTO _pages_v (parent_id, version_title, version_slug, version_layout_type, version_category, version__status, version_visual_content)
      SELECT id, title, slug, layout_type, category, _status, visual_content FROM pages;
    SELECT setval(pg_get_serial_sequence('pages', 'id'), 5, true);
  `)
  const before = await legacySnapshot()
  await migration.up(args)
  assert.deepEqual(
    await legacySnapshot(),
    before,
    'Original columns and version snapshots must be untouched',
  )
  const kinds = await query(
    'SELECT id, page_type, post_category_id FROM pages ORDER BY id',
  )
  assert.deepEqual(
    kinds.rows.map((x) => x.page_type),
    ['page', 'page', 'post', 'post', 'post'],
  )
  assert.ok(kinds.rows[2].post_category_id)
  const once = await query('SELECT * FROM post_categories ORDER BY id')
  await migration.up(args)
  assert.deepEqual(
    (await query('SELECT * FROM post_categories ORDER BY id')).rows,
    once.rows,
    'Migration must be idempotent',
  )
  assert.deepEqual(await legacySnapshot(), before)
  console.log(
    'PASS migration preserves existing content, URLs, status and versions; repeat creates no duplicates',
  )

  const category = await payload.create({
    collection: 'post-categories',
    data: { title: '새 카테고리', slug: 'new-category' },
    req,
  })
  const page = await payload.create({
    collection: 'pages',
    data: {
      pageType: 'page',
      title: '새 일반 페이지',
      slug: 'new-page',
      layoutType: 'layout-hero-grid',
      _status: 'published',
    },
    req,
  })
  const post = await payload.create({
    collection: 'pages',
    data: {
      pageType: 'post',
      title: '새 포스트',
      slug: 'new-post',
      layoutType: 'layout-split-article',
      postCategory: category.id,
      _status: 'published',
    },
    req,
  })
  await payload.update({
    collection: 'post-categories',
    id: category.id,
    data: { title: '변경한 카테고리' },
    req,
  })
  const renamed = await payload.findByID({
    collection: 'pages',
    id: post.id,
    depth: 1,
  })
  assert.equal(renamed.pageType, 'post')
  assert.equal(renamed._status, 'published')
  assert.equal(pageCategoryTitle(renamed), '변경한 카테고리')
  assert.equal(pagePublicPath(page), '/pages/new-page')
  const publishedPosts = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    where: { pageType: { equals: 'post' } },
    limit: 100,
  })
  assert.ok(publishedPosts.docs.some((doc) => doc.id === post.id))
  assert.ok(
    !publishedPosts.docs.some(
      (doc) => doc.id === page.id || doc.slug === 'legacy-draft',
    ),
  )
  console.log(
    'PASS new pages/posts, category rename and published-only type filtering',
  )
  await payload.delete({ collection: 'pages', id: page.id, req })
  await payload.delete({ collection: 'pages', id: post.id, req })
  await payload.delete({ collection: 'post-categories', id: category.id, req })

  await migration.down(args)
  assert.deepEqual(
    await legacySnapshot(),
    before,
    'Rollback must preserve every original page/version column',
  )
  await migration.up(args)
  assert.deepEqual(await legacySnapshot(), before)
  console.log(
    'PASS rollback and reapply preserve legacy documents and versions',
  )
} finally {
  await payload.destroy()
}
