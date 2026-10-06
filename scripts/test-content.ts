import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { CollectionSlug } from 'payload'

const payload = await getPayload({ config })
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3100'
const prefix = `qa-${randomBytes(6).toString('hex')}`
const cleanup: { collection: CollectionSlug; id: number }[] = []
const track = <T extends { id: number }>(
  collection: CollectionSlug,
  doc: T,
): T => {
  cleanup.push({ collection, id: doc.id })
  return doc
}
let token = ''
async function request(
  path: string,
  data?: object,
  authenticated = true,
  method = data ? 'POST' : 'GET',
) {
  return fetch(`${base}${path}`, {
    method,
    headers: {
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(authenticated ? { Authorization: `JWT ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
}

try {
  const password = randomBytes(24).toString('hex')
  const user = track(
    'users',
    await payload.create({
      collection: 'users',
      data: { email: `${prefix}@example.test`, password },
    }),
  )
  const login = await request(
    '/api/users/login',
    { email: user.email, password },
    false,
  )
  assert.equal(login.status, 200)
  token = (await login.json()).token
  const color = track(
    'dictionary',
    await payload.create({
      collection: 'dictionary',
      data: {
        term: '검증용 심해',
        slug: prefix,
        colorCode: { hex: '#aabbcc' },
        aliases: [{ alias: '검증동의어' }],
        summary: '공개 검증',
        _status: 'published',
      },
    }),
  )
  assert.equal(color.colorCode.rgb, '170, 187, 204')
  assert.equal(color.colorCode.hex, '#AABBCC')
  const patchColor = await request(
    `/api/dictionary/${color.id}`,
    { colorCode: { cmyk: '1, 2, 3, 4' } },
    true,
    'PATCH',
  )
  assert.equal(patchColor.status, 200)
  const patchedColor = (await patchColor.json()).doc
  assert.equal(patchedColor.colorCode.hex, '#AABBCC')
  assert.equal(patchedColor.colorCode.rgb, '170, 187, 204')
  const draft = track(
    'dictionary',
    await payload.create({
      collection: 'dictionary',
      draft: true,
      data: {
        term: '비공개 검증',
        slug: `${prefix}-draft`,
        colorCode: { hex: '#112233' },
        summary: '초안',
        _status: 'draft',
      },
    }),
  )
  const draftResponse = await request(
    `/api/dictionary/${draft.id}`,
    undefined,
    false,
  )
  assert.equal(draftResponse.status, 404)
  const search = await (
    await request(
      `/api/dictionary/search?q=${encodeURIComponent('검증동의어')}`,
      undefined,
      false,
    )
  ).json()
  assert(search.docs.some((doc: { id: number }) => doc.id === color.id))
  assert.equal(
    (
      await request(
        '/api/dictionary/search?q=%E3%85%85%E3%85%8E',
        undefined,
        false,
      )
    ).status,
    200,
  )
  assert.equal(
    (await request('/api/dictionary/search?page=-1', undefined, false)).status,
    400,
  )
  const invalid = await request('/api/dictionary', {
    slug: `${prefix}-invalid`,
    term: '잘못된 코드',
    summary: '검증',
    colorCode: { hex: 'red' },
    _status: 'published',
  })
  assert.equal(invalid.status, 400)
  const missingHex = await request('/api/dictionary', {
    slug: `${prefix}-empty`,
    term: '빈 코드',
    summary: '검증',
    colorCode: { hex: '' },
    _status: 'published',
  })
  assert.equal(missingHex.status, 400)
  const unsafeURL = await request('/api/dictionary', {
    slug: `${prefix}-link`,
    term: '잘못된 링크',
    summary: '검증',
    colorCode: { hex: '#112233' },
    relatedLinks: [{ title: '링크', url: 'javascript:alert(1)' }],
    _status: 'published',
  })
  assert.equal(unsafeURL.status, 400)
  const page = track(
    'pages',
    await payload.create({
      collection: 'pages',
      data: {
        title: '복제 검증 페이지',
        pageType: 'page',
        slug: `${prefix}-page`,
        layoutType: 'layout-hero-grid',
        blocks: [
          {
            blockType: 'hero',
            headline: '복제된 헤드라인',
            backgroundColor: '#AABBCC',
          },
          { blockType: 'outlink', title: '참고', url: 'https://example.com' },
        ],
        _status: 'published',
      },
    }),
  )
  const response = await request(`/api/pages/${page.id}/duplicate`, {})
  assert.equal(response.status, 200)
  const duplicate = track('pages', (await response.json()).doc)
  assert.equal(duplicate._status, 'draft')
  assert.notEqual(duplicate.slug, page.slug)
  assert.equal(duplicate.layoutType, page.layoutType)
  assert.equal(duplicate.blocks[0].headline, '복제된 헤드라인')
  assert.equal(duplicate.blocks[1].url, 'https://example.com')
  assert.equal(
    (await request(`/api/pages/${duplicate.id}`, undefined, false)).status,
    404,
  )
  assert.equal(
    (
      await request(
        `/api/pages/${page.id}`,
        { title: '허용되지 않은 변경' },
        false,
        'PATCH',
      )
    ).status,
    403,
  )
  const publishedCopy = await request(
    `/api/pages/${duplicate.id}`,
    { _status: 'published' },
    true,
    'PATCH',
  )
  assert.equal(publishedCopy.status, 200)
  assert.equal(
    (await request(`/pages/${duplicate.slug}`, undefined, false)).status,
    200,
  )
  const question = track(
    'quiz-questions',
    await payload.create({
      collection: 'quiz-questions',
      data: {
        slug: `${prefix}-quiz`,
        title: '검증 퀴즈',
        prompt: '질문',
        options: ['a', 'b', 'c', 'd'].map((optionKey) => ({
          optionKey,
          label: optionKey,
        })),
        _status: 'published',
      },
    }),
  )
  const ruleData = {
    question: question.id,
    q1OptionKey: 'a',
    q2Prompt: '두 번째 질문',
    q2Options: ['one', 'two'].map((optionKey) => ({
      optionKey,
      label: optionKey,
      resultColor: color.id,
      resultMessage: '결과',
    })),
    _status: 'published',
  }
  const rule = track(
    'quiz-rules',
    await payload.create({
      collection: 'quiz-rules',
      data: { ...ruleData, _status: 'published' },
    }),
  )
  assert.equal((await request('/api/quiz-rules', ruleData)).status, 400)
  assert.equal(
    (await request('/api/quiz-rules', { ...ruleData, q1OptionKey: 'missing' }))
      .status,
    400,
  )
  assert.equal(
    (
      await request('/api/quiz-rules', {
        ...ruleData,
        q1OptionKey: 'b',
        q2Options: ruleData.q2Options.map((option) => ({
          ...option,
          resultColor: draft.id,
        })),
      })
    ).status,
    400,
  )
  assert.equal(
    (
      await request(
        `/api/quiz-questions/${question.id}`,
        {
          options: ['b', 'c', 'd', 'e'].map((optionKey) => ({
            optionKey,
            label: optionKey,
          })),
          _status: 'published',
        },
        true,
        'PATCH',
      )
    ).status,
    400,
  )
  assert.equal(
    (
      await request('/api/quiz-questions', {
        slug: `${prefix}-short`,
        title: '짧은 질문',
        prompt: '검증',
        options: [{ optionKey: 'a', label: '하나' }],
        _status: 'published',
      })
    ).status,
    400,
  )
  assert.equal(
    (
      await request('/api/quiz-questions', {
        slug: `${prefix}-repeated`,
        title: '중복 질문',
        prompt: '검증',
        options: ['a', 'a', 'c', 'd'].map((optionKey) => ({
          optionKey,
          label: optionKey,
        })),
        _status: 'published',
      })
    ).status,
    400,
  )
  assert.equal(
    (
      await request(
        '/my-color/result/your-moment/missing/choice-1',
        undefined,
        false,
      )
    ).status,
    404,
  )
  console.log(
    'PASS: RGB normalization, draft privacy, alias search, validation, native duplicate, publication, quiz referential integrity and anonymous edit protection',
  )
  assert(rule.id)
} finally {
  for (const { collection, id } of cleanup.reverse())
    await payload.delete({ collection, id })
  await payload.destroy()
}
