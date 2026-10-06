import { test, expect } from '@playwright/test'
test('story query and named category bookmarks survive reload and clearing search', async ({
  page,
}) => {
  await page.goto('/stories?q=그림자')
  const search = page.getByRole('searchbox', { name: '이야기 검색' })
  await expect(search).toHaveValue('그림자')
  await expect(page.locator('.story-card')).toHaveCount(2)
  await page.reload()
  await expect(search).toHaveValue('그림자')
  await search.fill('')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(page.locator('.story-card')).toHaveCount(10)
  await page.reload()
  await expect(search).toHaveValue('')
  const category = page.locator('.gallery-filter button').nth(1)
  const name = await category.innerText()
  await page.goto(`/stories?category=${encodeURIComponent(name)}`)
  await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.reload()
  await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
test('gallery search survives reload and an unsuccessful search can be retried unchanged', async ({
  page,
}) => {
  await page.goto('/gallery')
  const name = await page.locator('.gallery-card h2').first().innerText()
  const search = page.getByRole('searchbox', { name: '장면 검색' })
  await search.fill(name)
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(page).toHaveURL(/q=/)
  await page.reload()
  await expect(search).toHaveValue(name)
  await page.route('**/api/features?**', (route) =>
    route.fulfill({ status: 503, json: { error: 'unavailable' } }),
  )
  await search.fill('아무것도없는장면')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(
    page.locator('.feature-element .notice[role="alert"]'),
  ).toHaveText('콘텐츠를 불러오지 못했습니다.')
  await page.unroute('**/api/features?**')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(
    page.locator('.feature-element .notice[role="alert"]'),
  ).toHaveCount(0)
  await expect(
    page.getByText('이 카테고리의 장면을 준비하고 있어요.'),
  ).toBeVisible()
})
