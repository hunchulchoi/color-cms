import type { Endpoint } from 'payload'
import { pageTypeFromDocument } from '../lib/page-model'

// Always restore into a draft, including requests from old admin tabs.
// Payload's default restore writes draft versions into the published document.
export const restorePageVersion: Endpoint = {
  path: '/versions/:id',
  method: 'post',
  handler: async (req) => {
    if (!req.user)
      return Response.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    const id = Number(req.routeParams?.id)
    if (!Number.isSafeInteger(id) || id < 1)
      return Response.json({ error: '버전을 확인하세요.' }, { status: 400 })
    const snapshot = await req.payload.findVersionByID({
      collection: 'pages',
      id: String(id),
      depth: 0,
      overrideAccess: false,
      req,
    })
    // Payload 3.90.2's Local API restore drops its `draft` option. Use the
    // normal draft update path so the published document remains untouched.
    const version = snapshot.version
    const doc = await req.payload.update({
      collection: 'pages',
      id: Number(snapshot.parent),
      data: {
        pageType: pageTypeFromDocument(version),
        systemKey: version.systemKey || null,
        postCategory: version.postCategory || null,
        title: version.title,
        slug: version.slug,
        layoutType: version.layoutType,
        category: version.category ?? null,
        tags: version.tags || [],
        featuredImage: version.featuredImage || null,
        seo: {
          metaTitle: version.seo?.metaTitle ?? null,
          metaDescription: version.seo?.metaDescription ?? null,
          ogImage: version.seo?.ogImage ?? null,
        },
        blocks: version.blocks || [],
        visualContent: version.visualContent ?? null,
        _status: 'draft',
      },
      draft: true,
      overrideAccess: false,
      overrideLock: false,
      req,
    })
    return Response.json({
      ...doc,
      message: '이전 내용을 초안으로 복원했습니다. 공개 페이지는 유지됩니다.',
    })
  },
}
