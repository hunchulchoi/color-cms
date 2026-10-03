import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { createVisualConfig } from '../src/lib/visual/config'
import { visualDataFromPage } from '../src/lib/visual/legacy'
import { formatAdminDate } from '../src/lib/admin-date'

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3101'
for (const url of [base, process.env.DATABASE_URL!])
  assert(
    ['127.0.0.1', 'localhost'].includes(new URL(url).hostname),
    'Use a local test database and server.',
  )
const payload = await getPayload({ config })
const key = `editor-fix-${randomBytes(6).toString('hex')}`
let userID: number | undefined
let pageID: number | undefined
const extraPages: number[] = []
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
try {
  const password = randomBytes(24).toString('hex')
  const user = await payload.create({
    collection: 'users',
    data: { email: `${key}@example.test`, password },
  })
  userID = user.id
  const login = await fetch(`${base}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: base },
    body: JSON.stringify({ email: user.email, password }),
  })
  assert.equal(login.status, 200)
  const { token } = await login.json()
  const definition = createVisualConfig()
  const data = visualDataFromPage()
  data.root.props!.title = '이전 초안 제목'
  data.root.props!.slug = key
  data.content = [
    {
      type: 'Body',
      props: {
        ...definition.components.Body.defaultProps!,
        id: key,
        content: '<p>캔버스 본문</p>',
      },
    },
  ] as typeof data.content
  const draft = await payload.create({
    collection: 'pages',
    data: {
      title: '이전 초안 제목',
      slug: key,
      layoutType: 'layout-hero-grid',
      visualContent: data,
      _status: 'draft',
    },
    draft: true,
  })
  pageID = draft.id
  const versions = await payload.findVersions({
    collection: 'pages',
    where: { parent: { equals: pageID } },
    sort: '-updatedAt',
    limit: 1,
  })
  const oldVersion = versions.docs[0]
  await payload.update({
    collection: 'pages',
    id: pageID,
    data: { title: '현재 공개 제목', _status: 'published' },
  })
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  // KST must remain explicit even when the browser and server use UTC.
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    timezoneId: 'UTC',
  })
  await context.addCookies([{ name: 'payload-token', value: token, url: base }])
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && /rsms\.me/.test(message.text()))
      errors.push(message.text())
  })
  await page.goto(`${base}/admin/collections/pages/${pageID}`)
  await expect(
    page.getByRole('link', { name: '페이지 목록으로', exact: true }),
  ).toBeVisible()
  await expect(page.locator('.app-header')).toBeHidden()
  await expect(page.locator('.nav-toggler:visible')).toHaveCount(0)
  const back = page.getByRole('link', { name: '페이지 목록으로', exact: true })
  const box = await back.boundingBox()
  assert(box)
  assert(
    await back.evaluate((element) => {
      const rect = element.getBoundingClientRect()
      return element.contains(
        document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        ),
      )
    }),
    'Back button must not be covered by the admin menu',
  )
  const frame = page.frameLocator('iframe').first()
  const text = frame.locator('[contenteditable="true"]').first()
  // Selecting a body component enables inline editing in Puck.
  await frame.getByText('캔버스 본문', { exact: true }).click()
  await expect(text).toBeVisible()
  for (const modifier of ['Control', 'Meta']) {
    const content = `인라인 저장 ${modifier} ${key}`
    await text.fill(content)
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/pages/visual-save') &&
        response.request().method() === 'POST',
    )
    await text.press(`${modifier}+s`)
    const response = await responsePromise
    assert.equal(response.status(), 200)
    await expect(
      page.getByRole('status').filter({ hasText: '초안을 저장했습니다' }),
    ).toBeVisible()
    const latest = await payload.findByID({
      collection: 'pages',
      id: pageID,
      draft: true,
    })
    assert(
      JSON.stringify(latest.visualContent).includes(content),
      `Iframe ${modifier}+S must save latest text: ${JSON.stringify(latest.visualContent)}`,
    )
  }
  await page.locator('.editor-topbar').click()
  const outsideSave = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/pages/visual-save') &&
      response.request().method() === 'POST',
  )
  await page.keyboard.press('Control+s')
  assert.equal((await outsideSave).status(), 200)
  await mkdir('test-results', { recursive: true })
  await page.screenshot({
    path: 'test-results/editor-shortcut-fixed.png',
    fullPage: true,
  })
  await page.goto(`${base}/admin/collections/pages/${pageID}/versions`)
  const date = formatAdminDate(oldVersion.updatedAt)
  const versionLink = page.locator(
    `a[href="/admin/collections/pages/${pageID}/versions/${oldVersion.id}"]`,
  )
  await expect(versionLink).toHaveText(date)
  await versionLink.click()
  await expect(
    page.getByRole('heading', { name: '버전 비교', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: '변경 이력 경로' }),
  ).toContainText(date)
  await expect(page.getByText('Search Text', { exact: true })).toHaveCount(0)
  await expect(
    page
      .frameLocator('iframe[title="선택한 버전 미리보기"]')
      .getByRole('heading', { name: '이전 초안 제목', exact: true }),
  ).toBeVisible()
  await page.screenshot({
    path: 'test-results/editor-version-fixed.png',
    fullPage: true,
  })
  page.once('dialog', async (dialog) => {
    assert(dialog.message().includes(date))
    assert(dialog.message().includes('공개 페이지는 그대로 유지'))
    await dialog.accept()
  })
  await page
    .getByRole('button', { name: '이 버전을 초안으로 복원', exact: true })
    .click()
  await page.waitForURL(`${base}/admin/collections/pages/${pageID}`)
  const restored = await payload.findByID({
    collection: 'pages',
    id: pageID,
    draft: true,
  })
  assert.equal(restored.title, '이전 초안 제목')
  assert.equal(restored._status, 'draft')
  const published = await payload.findByID({
    collection: 'pages',
    id: pageID,
    draft: false,
  })
  assert.equal(published.title, '현재 공개 제목')
  assert.equal(published._status, 'published')
  assert.equal((await fetch(`${base}/pages/${key}`)).status, 200)
  const publicAPI = await fetch(`${base}/api/pages/${pageID}`)
  assert.equal((await publicAPI.json()).title, '현재 공개 제목')
  // An old admin tab requesting draft=false must also preserve the public document.
  const oldRestore = await fetch(
    `${base}/api/pages/versions/${oldVersion.id}?draft=false`,
    {
      method: 'POST',
      headers: { Authorization: `JWT ${token}`, Origin: base },
    },
  )
  assert.equal(oldRestore.status, 200)
  assert.equal(
    (await payload.findByID({ collection: 'pages', id: pageID, draft: false }))
      ._status,
    'published',
  )
  assert.equal(
    (
      await fetch(`${base}/api/pages/versions/${oldVersion.id}`, {
        method: 'POST',
        headers: { Origin: base },
      })
    ).status,
    401,
  )
  const legacy = await payload.create({
    collection: 'pages',
    draft: true,
    data: {
      title: '기존 블록 초안',
      slug: `${key}-legacy`,
      layoutType: 'layout-hero-grid',
      blocks: [{ blockType: 'hero', headline: '이전 블록 헤드라인' }],
      _status: 'draft',
    },
  })
  extraPages.push(legacy.id)
  const legacyVersions = await payload.findVersions({
    collection: 'pages',
    where: { parent: { equals: legacy.id } },
    limit: 1,
  })
  await payload.update({
    collection: 'pages',
    id: legacy.id,
    data: {
      title: '새 시각 편집 공개본',
      visualContent: data,
      category: '새 카테고리',
      tags: [{ tag: '새 태그' }],
      seo: { metaTitle: '새 검색 제목' },
      _status: 'published',
    },
  })
  const legacyRestore = await fetch(
    `${base}/api/pages/versions/${legacyVersions.docs[0].id}`,
    {
      method: 'POST',
      headers: { Authorization: `JWT ${token}`, Origin: base },
    },
  )
  assert.equal(legacyRestore.status, 200)
  const legacyDraft = await payload.findByID({
    collection: 'pages',
    id: legacy.id,
    draft: true,
  })
  assert.equal(
    legacyDraft.visualContent,
    null,
    'Restoring a legacy version must remove newer visual content from the draft',
  )
  assert.equal(legacyDraft.category, null)
  assert.equal(legacyDraft.tags?.length || 0, 0)
  assert.equal(legacyDraft.seo?.metaTitle, null)
  assert.equal(legacyDraft.blocks?.[0]?.blockType, 'hero')
  assert.equal(
    (
      await payload.findByID({
        collection: 'pages',
        id: legacy.id,
        draft: false,
      })
    ).title,
    '새 시각 편집 공개본',
  )
  assert.deepEqual(errors, [])
  console.log(
    'PASS: iframe Ctrl/Cmd+S saves latest text, host shortcut, unobstructed navigation, KST history/detail/confirmation, internal fields hidden, UI and old-tab restoration preserve public content, anonymous restore blocked',
  )
} finally {
  await browser?.close()
  for (const id of extraPages) await payload.delete({ collection: 'pages', id })
  if (pageID) await payload.delete({ collection: 'pages', id: pageID })
  if (userID) await payload.delete({ collection: 'users', id: userID })
  await payload.destroy()
}
