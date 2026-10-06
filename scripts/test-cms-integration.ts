import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import { createLocalReq, getPayload, type CollectionSlug } from 'payload'
import type { QuizQuestion, QuizRule } from '../src/payload-types'
import config from '../src/payload.config'
import { settingsFromPage } from '../src/lib/visual/legacy'
import { dictionaryScreenData } from '../src/lib/visual/dictionary-data'
import { listingScreenData } from '../src/lib/visual/listing-data'
import { FEATURE_DEFAULTS, featureParameters } from '../src/lib/visual/features'
import { SCREEN_HEADINGS } from '../src/lib/screen-heading'
import type { VisualData } from '../src/lib/visual/types'

const database = new URL(process.env.DATABASE_URL || '')
const base = process.env.SMOKE_BASE_URL || ''
assert.equal(process.env.CMS_INTEGRATION_TEST, 'true')
assert.equal(database.hostname, 'db', 'Use the isolated compose.cms-test DB')
assert.equal(database.pathname, '/color_cms_tdd')
assert.equal(base, 'http://127.0.0.1:3101')
assert.equal(process.env.S3_ENDPOINT, 'http://127.0.0.1:1')
const payload = await getPayload({ config })
const key = `cms-tdd-${randomBytes(6).toString('hex')}`
let token = ''
const cleanup: { collection: CollectionSlug; id: number }[] = []
type Saved = { id: number; updatedAt: string; data: VisualData }
async function request(
  path: string,
  data?: object,
  method = data ? 'POST' : 'GET',
  auth = true,
) {
  return fetch(`${base}${path}`, {
    method,
    headers: {
      Origin: base,
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(auth ? { Authorization: `JWT ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
}
async function document<T>(
  path: string,
  data: object,
  method = 'POST',
): Promise<T> {
  const response = await request(path, data, method)
  const result = await response.json()
  assert([200, 201].includes(response.status), JSON.stringify(result))
  if (method === 'POST')
    cleanup.push({
      collection: path.split('/')[2] as CollectionSlug,
      id: result.doc.id,
    })
  return result.doc
}
async function save(
  data: VisualData,
  status: 'draft' | 'published',
  previous?: Saved,
): Promise<Saved> {
  const response = await request('/api/pages/visual-save', {
    data,
    status,
    id: previous?.id,
    updatedAt: previous?.updatedAt,
  })
  const result = await response.json()
  assert.equal(response.status, 200, JSON.stringify(result))
  if (!previous) cleanup.push({ collection: 'pages', id: result.id })
  return result
}
async function html(path: string) {
  const response = await request(path, undefined, 'GET', false)
  assert.equal(response.status, 200, path)
  return response.text()
}
function screenData(
  kind: 'dictionary' | 'gallery' | 'stories' | 'my-color',
  quizSlug: string,
): VisualData {
  const root = {
    props: settingsFromPage({
      title: `${key}-${kind}`,
      slug: kind,
      pageType: 'system',
      systemKey: kind,
    }),
  }
  if (kind === 'dictionary') return dictionaryScreenData(root)
  if (kind !== 'my-color') return listingScreenData(kind, root)
  return {
    root,
    content: [
      {
        type: 'ScreenHeading',
        props: { ...SCREEN_HEADINGS['my-color'], id: 'quiz-heading' },
      },
      {
        type: 'Quiz',
        props: { ...FEATURE_DEFAULTS, id: 'quiz-feature', quizSlug },
      },
    ],
  }
}
async function checkScreen(
  kind: 'dictionary' | 'gallery' | 'stories' | 'my-color',
  quiz: QuizQuestion,
) {
  const data = screenData(kind, quiz.slug)
  const heading = data.content[0]
  assert.equal(heading.type, 'ScreenHeading')
  if (heading.type !== 'ScreenHeading') throw new Error('Missing heading')
  const first = `${key}-${kind}-first`,
    second = `${key}-${kind}-second`
  heading.props.headline = first
  const feature = data.content[1]
  if (feature.type === 'ColorSearch')
    feature.props.dictionaryUI = {
      ...feature.props.dictionaryUI!,
      searchLabel: `${key}-search`,
      breadcrumbLabel: `${key}-breadcrumb`,
    }
  if (feature.type === 'Quiz')
    feature.props.quizUI = {
      ...feature.props.quizUI!,
      introTitle: `${key}-intro`,
      resultMetaTitle: `${key} {color}`,
      resultDescription: `${key} {message}`,
    }
  if (feature.type === 'GalleryFeed' || feature.type === 'PostFeed')
    feature.props.listingUI = {
      ...feature.props.listingUI!,
      searchLabel: `${key}-${kind}-search`,
      emptyTitle: `${key}-${kind}-empty`,
    }
  let current = await save(data, 'draft')
  assert(
    !(await html(`/${kind}`)).includes(first),
    'Draft leaked into public screen',
  )
  current = await save(data, 'published', current)
  assert((await html(`/${kind}`)).includes(first), 'Published heading missing')
  if (kind === 'dictionary')
    assert(
      (await html(`/dictionary/${key}-color`)).includes(`${key}-breadcrumb`),
    )
  if (kind === 'my-color') {
    assert((await html('/my-color')).includes(`${key}-intro`))
    assert(
      (
        await html(
          `/my-color/result/${quiz.slug}/${quiz.options[0].optionKey}/${ruleKeys[0]}`,
        )
      ).includes(`${key} 결과 메시지`),
    )
  }
  if (kind === 'gallery' || kind === 'stories')
    assert((await html(`/${kind}`)).includes(`${key}-${kind}-search`))
  const versions = await payload.findVersions({
    collection: 'pages',
    where: { parent: { equals: current.id } },
    limit: 20,
    depth: 0,
  })
  const snapshot = versions.docs.find(
    (item) =>
      item.version._status === 'published' &&
      JSON.stringify(item.version.visualContent).includes(first),
  )
  assert(snapshot, 'Published version not stored')
  heading.props.headline = second
  current = await save(data, 'draft', current)
  assert(
    (await html(`/${kind}`)).includes(first),
    'Saving a draft changed public content',
  )
  assert(!(await html(`/${kind}`)).includes(second))
  current = await save(data, 'published', current)
  assert((await html(`/${kind}`)).includes(second))
  const restore = await request(`/api/pages/versions/${snapshot.id}`, {})
  assert.equal(restore.status, 200, await restore.text())
  const restored = await payload.findByID({
    collection: 'pages',
    id: current.id,
    draft: true,
    depth: 0,
  })
  assert.equal(restored._status, 'draft')
  assert(JSON.stringify(restored.visualContent).includes(first))
  assert(
    (await html(`/${kind}`)).includes(second),
    'Restore changed public content',
  )
  current = await save(restored.visualContent as VisualData, 'published', {
    ...current,
    updatedAt: restored.updatedAt,
  })
  assert(
    (await html(`/${kind}`)).includes(first),
    'Restored draft did not republish',
  )
  console.log(
    `PASS ${kind}: actual draft/save/publish/version/restore/republish and public copy`,
  )
  return current
}
let ruleKeys: string[] = []
try {
  if (process.env.CMS_TEST_PHASE === 'setup') {
    console.log('PASS isolated test schema initialized')
  } else {
    const password = randomBytes(24).toString('hex')
    const user = await payload.create({
      collection: 'users',
      data: { email: `${key}@example.test`, password },
    })
    cleanup.push({ collection: 'users', id: user.id })
    const login = await request(
      '/api/users/login',
      { email: user.email, password },
      'POST',
      false,
    )
    assert.equal(login.status, 200)
    token = (await login.json()).token
    for (const [path, method] of [
      ['/api/pages/visual-save', 'POST'],
      ['/api/quiz-questions/ready', 'GET'],
      ['/api/quiz-questions/1/clone', 'POST'],
    ] as const)
      assert.equal(
        (await request(path, method === 'POST' ? {} : undefined, method, false))
          .status,
        401,
      )
    const color = await document<{ id: number }>('/api/dictionary', {
      term: '통합 검수 컬러',
      slug: `${key}-color`,
      summary: '격리 검수',
      colorCode: { hex: '#AABBCC' },
      _status: 'published',
    })
    const quiz = await document<QuizQuestion>('/api/quiz-questions', {
      title: '격리 검수 퀴즈',
      slug: `${key}-quiz`,
      prompt: '첫 질문',
      options: [1, 2, 3, 4].map((i) => ({ label: `선택 ${i}` })),
      _status: 'published',
    })
    assert(quiz.options.every((option) => option.optionKey))
    const renamed = await document<QuizQuestion>(
      `/api/quiz-questions/${quiz.id}`,
      {
        options: quiz.options
          .map((option) => ({ ...option, label: `${option.label} 수정` }))
          .reverse(),
        _status: 'published',
      },
      'PATCH',
    )
    assert.deepEqual(
      renamed.options.map((option) => option.optionKey),
      quiz.options.map((option) => option.optionKey).reverse(),
    )
    const rules: QuizRule[] = []
    for (const option of quiz.options)
      rules.push(
        await document<QuizRule>('/api/quiz-rules', {
          question: quiz.id,
          q1OptionKey: option.optionKey,
          q2Prompt: '두 번째 질문',
          q2Options: [1, 2].map((i) => ({
            label: `결과 ${i}`,
            resultColor: color.id,
            resultMessage: '결과 메시지',
          })),
          _status: 'published',
        }),
      )
    ruleKeys = rules[0].q2Options.map((option) => option.optionKey)
    const ready = await (await request('/api/quiz-questions/ready')).json()
    assert(JSON.stringify(ready).includes(quiz.slug))
    const screens = new Map<string, Saved>()
    for (const kind of [
      'dictionary',
      'gallery',
      'stories',
      'my-color',
    ] as const)
      screens.set(kind, await checkScreen(kind, quiz))
    const categories = []
    for (const title of ['첫 분류', '둘째 분류'])
      categories.push(
        await document<{ id: number }>('/api/post-categories', {
          title,
          slug: `${key}-category-${categories.length}`,
        }),
      )
    const posts = []
    for (const [index, title] of ['첫글', '다음글'].entries())
      posts.push(
        await document<{ id: number; slug: string }>('/api/pages', {
          pageType: 'post',
          title,
          slug: `${key}-post-${index}`,
          postCategory: categories[index].id,
          layoutType: 'layout-hero-grid',
          _status: 'published',
        }),
      )
    const stories = screens.get('stories')!
    const listing = stories.data.content.find(
      (item) => item.type === 'PostFeed',
    )!
    assert.equal(listing.type, 'PostFeed')
    if (listing.type !== 'PostFeed') throw new Error('Missing post feed')
    listing.props.sort = 'selected'
    listing.props.selectedIDs = posts
      .map((post) => post.id)
      .reverse()
      .join(',')
    listing.props.pageSize = 1
    listing.props.categoryOrder = categories
      .map((category) => category.id)
      .reverse()
      .join(',')
    await save(stories.data, 'published', stories)
    for (const page of [1, 2]) {
      const result = await (
        await request(
          `/api/features?${featureParameters('PostFeed', listing.props, page)}`,
          undefined,
          'GET',
          false,
        )
      ).json()
      assert.deepEqual(
        result.posts.map((post: { id: number }) => post.id),
        [posts[2 - page].id],
      )
      assert.deepEqual(
        result.categories.map((category: { id: number }) => category.id),
        categories.map((category) => category.id).reverse(),
      )
      assert.equal(result.totalDocs, 2)
      assert.equal(result.page, page)
      assert.equal(result.totalPages, 2)
      assert(
        (await html(`/stories?page=${page}`)).includes(
          `href="/pages/${posts[2 - page].slug}"`,
        ),
      )
    }
    const filtered = await (
      await request(
        `/api/features?${featureParameters('PostFeed', listing.props, 1, '첫글', String(categories[0].id))}`,
        undefined,
        'GET',
        false,
      )
    ).json()
    assert.deepEqual(
      filtered.posts.map((post: { id: number }) => post.id),
      [posts[0].id],
    )
    const empty = await (
      await request(
        `/api/features?${featureParameters('PostFeed', { ...listing.props, selectedIDs: '' })}`,
        undefined,
        'GET',
        false,
      )
    ).json()
    assert.equal(empty.totalDocs, 0)
    assert.deepEqual(empty.posts, [])
    console.log(
      'PASS actual selected post ordering, category priority, filtered pagination, public URLs and empty selection',
    )
    const sourceBefore = await payload.findByID({
      collection: 'quiz-questions',
      id: quiz.id,
      depth: 0,
      draft: false,
    })
    const cloneResponse = await request(
      `/api/quiz-questions/${quiz.id}/clone`,
      {},
    )
    assert.equal(cloneResponse.status, 201, await cloneResponse.clone().text())
    const clone = await cloneResponse.json()
    cleanup.push({ collection: 'quiz-questions', id: clone.id })
    const cloned = await payload.findByID({
      collection: 'quiz-questions',
      id: clone.id,
      draft: true,
      depth: 0,
    })
    assert.equal(cloned._status, 'draft')
    assert.notEqual(cloned.slug, quiz.slug)
    assert.deepEqual(
      cloned.options.map((option) => option.optionKey),
      sourceBefore.options.map((option) => option.optionKey),
    )
    assert(
      cloned.options.every(
        (option) =>
          !sourceBefore.options.some((source) => source.id === option.id),
      ),
    )
    const clonedRules = await payload.find({
      collection: 'quiz-rules',
      where: { question: { equals: clone.id } },
      draft: true,
      depth: 0,
      limit: 10,
    })
    for (const rule of clonedRules.docs)
      cleanup.push({ collection: 'quiz-rules', id: rule.id })
    assert.equal(clonedRules.totalDocs, 4)
    assert(clonedRules.docs.every((rule) => rule._status === 'draft'))
    assert.deepEqual(
      await payload.findByID({
        collection: 'quiz-questions',
        id: quiz.id,
        depth: 0,
        draft: false,
      }),
      sourceBefore,
    )
    assert(
      (
        await html(
          `/my-color/result/${quiz.slug}/${quiz.options[0].optionKey}/${ruleKeys[0]}`,
        )
      ).includes('결과 메시지'),
    )
    console.log(
      'PASS actual quiz clone: four draft branches, stable keys, new row IDs, original and result URL preserved',
    )
    await document(
      `/api/quiz-questions/${clone.id}`,
      { _status: 'published' },
      'PATCH',
    )
    for (const rule of clonedRules.docs)
      await document(
        `/api/quiz-rules/${rule.id}`,
        { _status: 'published' },
        'PATCH',
      )
    assert(
      JSON.stringify(
        await (await request('/api/quiz-questions/ready')).json(),
      ).includes(cloned.slug),
    )
    const operating = screens.get('my-color')!
    const quizElement = operating.data.content.find(
      (item) => item.type === 'Quiz',
    )!
    assert.equal(quizElement.type, 'Quiz')
    if (quizElement.type !== 'Quiz') throw new Error('Missing quiz')
    quizElement.props.quizSlug = cloned.slug
    await save(operating.data, 'published', operating)
    assert((await html('/my-color')).includes(cloned.slug))
    assert(
      (
        await html(
          `/my-color/result/${quiz.slug}/${quiz.options[0].optionKey}/${ruleKeys[0]}`,
        )
      ).includes('결과 메시지'),
    )
    console.log(
      'PASS actual operating quiz switch: published clone selected, original result URL still available',
    )
    const tables = [
      'quiz_questions',
      'quiz_questions_options',
      '_quiz_questions_v',
      '_quiz_questions_v_version_options',
      'quiz_rules',
      'quiz_rules_q2_options',
      '_quiz_rules_v',
      '_quiz_rules_v_version_q2_options',
    ]
    async function counts() {
      const result: Record<string, unknown> = {}
      for (const table of tables)
        result[table] = (
          await payload.db.drizzle.execute(
            sql.raw(`select count(*)::int as count from "${table}"`),
          )
        ).rows
      return result
    }
    const before = await counts()
    const failKey = quiz.options[1].optionKey
    assert(/^[a-zA-Z0-9_-]+$/.test(failKey))
    await payload.db.drizzle.execute(
      sql.raw(
        `CREATE FUNCTION cms_tdd_fail_clone() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.question_id <> ${quiz.id} AND NEW.q1_option_key = '${failKey}' THEN RAISE EXCEPTION 'cms_tdd rollback test'; END IF; RETURN NEW; END $$; CREATE TRIGGER cms_tdd_fail_clone BEFORE INSERT ON quiz_rules FOR EACH ROW EXECUTE FUNCTION cms_tdd_fail_clone();`,
      ),
    )
    try {
      assert.equal(
        (await request(`/api/quiz-questions/${quiz.id}/clone`, {})).status,
        500,
      )
      assert.deepEqual(
        await counts(),
        before,
        'Failed clone left partial rows or versions',
      )
      assert.deepEqual(
        await payload.findByID({
          collection: 'quiz-questions',
          id: quiz.id,
          depth: 0,
          draft: false,
        }),
        sourceBefore,
      )
    } finally {
      await payload.db.drizzle.execute(
        sql.raw(
          'DROP TRIGGER cms_tdd_fail_clone ON quiz_rules; DROP FUNCTION cms_tdd_fail_clone();',
        ),
      )
    }
    console.log(
      'PASS actual PostgreSQL rollback: question/options/rules/versions all preserved after mid-clone failure',
    )
  }
} finally {
  const req = await createLocalReq(
    { context: { disableRevalidation: true } },
    payload,
  )
  for (const item of cleanup.reverse()) await payload.delete({ ...item, req })
  await payload.destroy()
}
