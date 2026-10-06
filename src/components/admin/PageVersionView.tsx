import { notFound } from 'next/navigation'
import type { DocumentViewServerProps } from 'payload'
import type { Page } from '@/payload-types'
import { visualDataFromPage } from '@/lib/visual/legacy'
import { VisualContent } from '@/components/VisualContent'
import { PageVersionDetails } from './PageVersionDetails'
import { formatAdminDate } from '@/lib/admin-date'

export async function PageVersionView({
  initPageResult,
  routeSegments,
}: DocumentViewServerProps) {
  const { req, docID, permissions } = initPageResult
  const id = Number(routeSegments.at(-1))
  if (!Number.isSafeInteger(id) || id < 1) notFound()
  const snapshot = await req.payload.findVersionByID({
    collection: 'pages',
    id: String(id),
    depth: 1,
    overrideAccess: false,
    req,
  })
  if (String(snapshot.parent) !== String(docID)) notFound()
  const current = await req.payload.findByID({
    collection: 'pages',
    id: Number(docID),
    depth: 1,
    draft: true,
    overrideAccess: false,
    req,
  })
  const date = formatAdminDate(snapshot.updatedAt)
  const layouts = {
    'layout-hero-grid': '헤드라인·그리드',
    'layout-split-article': '아티클',
    'layout-visual-showcase': '비주얼 쇼케이스',
    'layout-timeline': '타임라인',
  }
  const panel = (page: Partial<Page>) => {
    const data = visualDataFromPage(page)
    const settings = data.root.props!
    return (
      <>
        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: '110px 1fr',
            gap: 12,
            padding: 24,
            fontSize: 13,
          }}
        >
          <dt>페이지 제목</dt>
          <dd>{settings.title}</dd>
          <dt>URL 이름</dt>
          <dd>{settings.slug}</dd>
          <dt>카테고리</dt>
          <dd>{settings.category || '—'}</dd>
          <dt>태그</dt>
          <dd>{settings.tags || '—'}</dd>
          <dt>디자인 템플릿</dt>
          <dd>{layouts[settings.layoutType]}</dd>
          <dt>검색 제목</dt>
          <dd>{settings.metaTitle || '—'}</dd>
          <dt>검색 설명</dt>
          <dd>{settings.metaDescription || '—'}</dd>
          <dt>공유 이미지</dt>
          <dd>
            {typeof page.seo?.ogImage === 'object'
              ? page.seo.ogImage?.alt || page.seo.ogImage?.filename || '—'
              : page.seo?.ogImage || '—'}
          </dd>
        </dl>
        <main
          className={
            settings.systemKey === 'home'
              ? 'home-system-screen'
              : `shell content-page ${settings.layoutType}`
          }
        >
          {settings.systemKey !== 'home' && (
            <header className="content-heading">
              <span className="eyebrow">{settings.category || 'JOURNAL'}</span>
              <h1>{settings.title}</h1>
            </header>
          )}
          <VisualContent data={data} />
        </main>
      </>
    )
  }
  return (
    <PageVersionDetails
      pageID={Number(docID)}
      versionID={id}
      date={date}
      status={
        snapshot.version._status === 'published' ? '발행 버전' : '초안 버전'
      }
      canRestore={Boolean(permissions.collections?.pages?.update)}
      current={panel(current)}
      selected={panel(snapshot.version)}
    />
  )
}
