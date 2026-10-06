import Link from 'next/link'
import { cms, findPostCategories, findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { normalizeSearch } from '@/lib/color'
import { StoryCard } from '@/components/StoryCard'
import { systemMetadata } from '@/lib/site'
export const revalidate = 60
export function generateMetadata() {
  return systemMetadata(
    'stories',
    '색의 이야기',
    '일상의 장면에서 발견한 색에 관한 이야기.',
  )
}
export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; category?: string }>
}) {
  const params = await searchParams
  const screen = await findSystemPage('stories')
  if (screen?.visualContent) return <SystemScreen page={screen} />
  const query = typeof params.q === 'string' ? params.q.slice(0, 80) : ''
  const category =
    typeof params.category === 'string' ? params.category.slice(0, 40) : ''
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1))
  const payload = await cms()
  const categories = await findPostCategories()
  const categoryIDs = categories
    .filter((item) => item.title === category)
    .map((item) => item.id)
  const [result, categoryList] = await Promise.all([
    payload.find({
      collection: 'pages',
      overrideAccess: false,
      limit: 12,
      depth: 1,
      page: Math.trunc(page),
      sort: '-createdAt',
      where: {
        and: [
          { pageType: { equals: 'post' } },
          ...(category
            ? [
                categoryIDs.length
                  ? { postCategory: { in: categoryIDs } }
                  : { id: { equals: 0 } },
              ]
            : []),
          ...(query
            ? [{ searchText: { contains: normalizeSearch(query) } }]
            : []),
        ],
      },
    }),
    Promise.resolve(categories.map((item) => item.title)),
  ])
  const filterHref = (value: string) => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (value) params.set('category', value)
    const search = params.toString()
    return `/stories${search ? `?${search}` : ''}`
  }
  return (
    <main className="shell page-main">
      <div className="page-heading">
        <span className="eyebrow">THE COLOR JOURNAL</span>
        <h1>색을 읽는 시간.</h1>
        <p>
          익숙한 풍경도 다른 색으로 바라보면 새로운 이야기가 됩니다.
          <br />
          일상과 문화, 그리고 취향의 작은 기록들.
        </p>
        <span className="page-index">04 — JOURNAL</span>
      </div>
      <form className="story-search" role="search">
        <label htmlFor="story-search">이야기 검색</label>
        <input
          id="story-search"
          name="q"
          type="search"
          maxLength={80}
          defaultValue={query}
          placeholder="제목, 태그, 본문으로 검색"
        />
        {category && <input type="hidden" name="category" value={category} />}
        <button className="button" type="submit">
          검색
        </button>
      </form>
      {categoryList.length > 0 && (
        <nav className="gallery-filter" aria-label="이야기 카테고리">
          <Link
            className={!category ? 'active' : ''}
            aria-current={!category ? 'true' : undefined}
            href={filterHref('')}
          >
            전체 <span>{result.totalDocs}</span>
          </Link>
          {categoryList.map((name) => (
            <Link
              key={name}
              className={category === name ? 'active' : ''}
              aria-current={category === name ? 'true' : undefined}
              href={filterHref(name)}
            >
              {name}
            </Link>
          ))}
        </nav>
      )}
      <p className="story-result-count">{result.totalDocs}개의 이야기</p>
      <div className="story-grid">
        {result.docs.map((page, index) => (
          <StoryCard key={page.id} page={page} index={index} />
        ))}
      </div>
      {result.docs.length === 0 && (
        <div className="empty-state">
          <h2>아직 이 이야기를 찾지 못했어요.</h2>
          <p>다른 단어로 다시 찾아보세요.</p>
        </div>
      )}
      {result.totalPages > 1 && (
        <nav className="pagination" aria-label="이야기 페이지">
          {result.hasPrevPage && (
            <a
              href={`/stories?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&page=${page - 1}`}
            >
              이전
            </a>
          )}
          <span>
            {result.page} / {result.totalPages}
          </span>
          {result.hasNextPage && (
            <a
              href={`/stories?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&page=${page + 1}`}
            >
              다음
            </a>
          )}
        </nav>
      )}
    </main>
  )
}
