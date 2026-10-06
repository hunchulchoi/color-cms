import type { DocumentViewServerProps } from 'payload'
import type { Page } from '@/payload-types'
import { visualDataFromPage } from '@/lib/visual/legacy'
import { hydrateHomeData } from '@/lib/visual/hydrate-home'
import { PageEditor } from './PageEditor'

export async function PageEditorView({
  doc,
  initPageResult,
  searchParams,
}: DocumentViewServerProps) {
  const { req } = initPageResult
  const page = doc?.id
    ? await req.payload.findByID({
        collection: 'pages',
        id: doc.id,
        depth: 1,
        draft: true,
        overrideAccess: false,
        req,
      })
    : null
  const data = await hydrateHomeData(
    req.payload,
    visualDataFromPage(page as Page | null),
  )
  if (!page) {
    const pageType = searchParams?.pageType === 'post' ? 'post' : 'page'
    data.root.props!.pageType = pageType
    data.root.props!.title = pageType === 'post' ? '새 포스트' : '새 페이지'
    data.root.props!.slug = `${pageType}-${crypto.randomUUID().slice(0, 8)}`
    data.root.props!.layoutType =
      pageType === 'post' ? 'layout-split-article' : 'layout-hero-grid'
  }
  return (
    <PageEditor
      key={page?.id || 'new'}
      initialData={data}
      id={page?.id}
      updatedAt={page?.updatedAt}
      status={page?._status || 'draft'}
    />
  )
}
