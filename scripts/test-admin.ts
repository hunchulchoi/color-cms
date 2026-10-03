import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import { chromium } from '@playwright/test'
import config from '../src/payload.config'
const payload = await getPayload({ config })
const key = randomBytes(6).toString('hex')
const password = randomBytes(24).toString('hex')
const user = await payload.create({
  collection: 'users',
  data: { email: `admin-qa-${key}@example.test`, password },
})
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3100'
  await page.goto(`${base}/admin/login`)
  await page.locator('input[type="email"]').fill(user.email)
  await page.locator('input[type="password"]').fill(password)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(`${base}/admin`, { timeout: 60_000 })
  for (const [slug, label] of [
    ['pages', '페이지 제목'],
    ['dictionary', '단어명'],
    ['quiz-questions', '첫 번째 질문'],
    ['quiz-rules', '두 번째 질문'],
    ['galleries', '제목'],
  ]) {
    await page.goto(`${base}/admin/collections/${slug}/create`)
    await page.waitForLoadState('networkidle')
    await page
      .getByText(label, { exact: false })
      .first()
      .waitFor({ state: 'visible', timeout: 60_000 })
    assert(!(await page.getByText('Application error').count()))
    if (slug === 'pages')
      await page.screenshot({
        path: 'test-results/admin-pages.png',
        fullPage: true,
      })
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS: administrator UI login and all five CMS creation forms render without client errors',
  )
} finally {
  await browser.close()
  await payload.delete({ collection: 'users', id: user.id })
  await payload.destroy()
}
