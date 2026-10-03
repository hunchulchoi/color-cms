import type { DocumentViewServerProps } from 'payload'
import type { Page } from '@/payload-types'
import { visualDataFromPage } from '@/lib/visual/legacy'
import { PageEditor } from './PageEditor'

export async function PageEditorView({
  doc,
  initPageResult,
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
  const data = visualDataFromPage(page as Page | null)
  if (!page) {
    data.root.props!.title = '새 페이지'
    data.root.props!.slug = `page-${crypto.randomUUID().slice(0, 8)}`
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
