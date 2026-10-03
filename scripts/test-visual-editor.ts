import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'
import { createVisualConfig } from '../src/lib/visual/config'
import { visualDataFromPage } from '../src/lib/visual/legacy'
import type { VisualData } from '../src/lib/visual/types'

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3101'
if (
  !['127.0.0.1', 'localhost'].includes(new URL(base).hostname) ||
  !['127.0.0.1', 'localhost'].includes(
    new URL(process.env.DATABASE_URL!).hostname,
  )
)
  throw new Error(
    'Run visual editor checks against a local test database and server.',
  )
const payload = await getPayload({ config })
const key = `visual-qa-${randomBytes(6).toString('hex')}`
const pages: number[] = []
let mediaID: number | undefined
let userID: number | undefined
let token = ''
async function request(
  path: string,
  data?: object,
  auth = true,
  method = data ? 'POST' : 'GET',
  origin = base,
) {
  return fetch(`${base}${path}`, {
    method,
    headers: {
      Origin: origin,
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(auth ? { Authorization: `JWT ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
}
async function save(
  data: VisualData,
  status: 'draft' | 'published',
  previous?: { id: number; updatedAt: string },
) {
  const response = await request('/api/pages/visual-save', {
    data,
    status,
    id: previous?.id,
    updatedAt: previous?.updatedAt,
  })
  const result = await response.json()
  assert.equal(response.status, 200, JSON.stringify(result))
  return result as { id: number; updatedAt: string; data: VisualData }
}
try {
  const password = randomBytes(24).toString('hex')
  const user = await payload.create({
    collection: 'users',
    data: { email: `${key}@example.test`, password },
  })
  userID = user.id
  const login = await request(
    '/api/users/login',
    { email: user.email, password },
    false,
  )
  assert.equal(login.status, 200)
  token = (await login.json()).token
  assert.equal((await request('/api/pages/visual-save', {}, false)).status, 401)
  assert.equal(
    (
      await request(
        '/api/pages/visual-save',
        {},
        true,
        'POST',
        'https://unrelated.test',
      )
    ).status,
    403,
  )
  const editor = await request('/admin/collections/pages/create')
  assert.equal(editor.status, 200)
  assert(
    (await editor.text()).includes('PAGE STUDIO'),
    'Visual editor must render in the native admin create route',
  )
  const legacy = await payload.create({
    collection: 'pages',
    data: {
      title: '기존 페이지',
      slug: `${key}-legacy`,
      layoutType: 'layout-hero-grid',
      blocks: [
        {
          blockType: 'hero',
          headline: '기존 헤드라인',
          subtitle: '기존 소개',
          backgroundColor: '#A8B3A0',
        },
        {
          blockType: 'outlink',
          title: '기존 링크',
          url: 'https://example.com',
        },
      ],
      _status: 'draft',
    },
    draft: true,
  })
  pages.push(legacy.id)
  const migrated = visualDataFromPage(legacy)
  assert.deepEqual(
    migrated.content.map((item) => item.type),
    ['Hero', 'Link'],
  )
  assert.equal(
    migrated.content[0].type === 'Hero' && migrated.content[0].props.headline,
    '기존 헤드라인',
  )
  const existingEditor = await request(`/admin/collections/pages/${legacy.id}`)
  assert.equal(existingEditor.status, 200)
  assert((await existingEditor.text()).includes('기존 헤드라인'))
  const definition = createVisualConfig()
  const png = await sharp({
    create: { width: 24, height: 24, channels: 3, background: '#A8B3A0' },
  })
    .png()
    .toBuffer()
  const form = new FormData()
  form.set(
    'file',
    new Blob([new Uint8Array(png)], { type: 'image/png' }),
    `${key}.png`,
  )
  form.set('_payload', JSON.stringify({ alt: '시각 편집 테스트 이미지' }))
  const upload = await fetch(`${base}/api/media`, {
    method: 'POST',
    headers: { Authorization: `JWT ${token}` },
    body: form,
  })
  assert.equal(upload.status, 201)
  const image = (await upload.json()).doc
  mediaID = image.id
  const data = visualDataFromPage()
  data.root.props!.title = '시각 편집 검증'
  data.root.props!.slug = key
  data.root.props!.tags = '캔버스, 편집'
  data.content = [
    {
      type: 'Hero',
      props: {
        ...definition.components.Hero.defaultProps!,
        id: `${key}-hero`,
        headline: '직접 편집한 제목',
      },
    },
    {
      type: 'Body',
      props: {
        ...definition.components.Body.defaultProps!,
        id: `${key}-body`,
        content:
          '<p><strong>서식 있는 본문</strong></p><script>alert(1)</script><img src="x" onerror="alert(1)"><a href="javascript:alert(1)">안전한 링크</a>',
      },
    },
    {
      type: 'Image',
      props: {
        ...definition.components.Image.defaultProps!,
        id: `${key}-image`,
        media: { ...image, url: 'https://untrusted.test/forged.png' },
      },
    },
    {
      type: 'Columns',
      props: {
        left: [
          {
            type: 'Link',
            props: {
              ...definition.components.Link.defaultProps!,
              id: `${key}-link`,
              title: '중첩 링크',
            },
          },
        ],
        right: [{ type: 'Spacer', props: { id: `${key}-spacer`, height: 40 } }],
        id: `${key}-columns`,
        ratio: 'equal',
        gap: 24,
      },
    },
  ] as VisualData['content']
  const draft = await save(data, 'draft')
  pages.push(draft.id)
  const savedImage = draft.data.content.find((item) => item.type === 'Image')!
  assert(
    savedImage.type === 'Image' && savedImage.props.media?.url === image.url,
    'Media references must be resolved from the library',
  )
  assert.equal((await request(`/pages/${key}`, undefined, false)).status, 404)
  const clean = draft.data.content.find((item) => item.type === 'Body')!
  assert.equal(clean.type, 'Body')
  if (clean.type === 'Body') {
    assert(!clean.props.content.includes('<script'))
    assert(!clean.props.content.includes('onerror'))
    assert(!clean.props.content.includes('javascript:'))
  }
  const published = await save(data, 'published', draft)
  const publicPage = await request(`/pages/${key}`, undefined, false)
  assert.equal(publicPage.status, 200)
  const html = await publicPage.text()
  assert(html.includes('직접 편집한 제목'))
  assert(
    html.includes('<strong>서식 있는 본문</strong>'),
    'Rich text must render as HTML on the public page',
  )
  assert(html.includes('중첩 링크'), 'Nested columns must render')
  assert.equal(
    (
      await request('/api/pages/visual-save', {
        data,
        status: 'draft',
        id: draft.id,
        updatedAt: draft.updatedAt,
      })
    ).status,
    409,
  )
  const nextData = structuredClone(data)
  nextData.root.props!.title = '발행 전 수정'
  const nextDraft = await save(nextData, 'draft', published)
  const publicDocument = await request(
    `/api/pages/${draft.id}`,
    undefined,
    false,
  )
  assert.equal(
    (await publicDocument.json()).title,
    '시각 편집 검증',
    'Saving a draft must preserve the published version',
  )
  const invalid = structuredClone(nextData)
  invalid.content.push({
    type: 'Image',
    props: {
      ...definition.components.Image.defaultProps!,
      id: `${key}-missing-media`,
    },
  } as VisualData['content'][number])
  assert.equal(
    (
      await request('/api/pages/visual-save', {
        data: invalid,
        status: 'published',
        id: nextDraft.id,
        updatedAt: nextDraft.updatedAt,
      })
    ).status,
    400,
  )
  const duplicate = await request(`/api/pages/${draft.id}/duplicate`, {})
  assert.equal(duplicate.status, 200)
  const copy = (await duplicate.json()).doc
  pages.push(copy.id)
  assert.equal(copy._status, 'draft')
  assert.notEqual(copy.slug, key)
  assert.equal(copy.visualContent.content.length, data.content.length)
  const versions = await payload.findVersions({
    collection: 'pages',
    where: { parent: { equals: draft.id } },
    limit: 10,
  })
  assert(
    versions.docs.some((item) => item.version.visualContent),
    'Visual content must be included in document version history',
  )
  console.log(
    'PASS: native editor routes, legacy conversion, authentication, origin checks, draft/publish, rich text sanitization, nested layout rendering, conflict detection, media validation, duplication and version history',
  )
} finally {
  for (const id of pages.reverse())
    await payload.delete({ collection: 'pages', id })
  if (mediaID) await payload.delete({ collection: 'media', id: mediaID })
  if (userID) await payload.delete({ collection: 'users', id: userID })
  await payload.destroy()
}
