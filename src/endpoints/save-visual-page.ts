import type { Endpoint } from 'payload'
import type { Page as PageDocument } from '@/payload-types'
import type { VisualData } from '@/lib/visual/types'
import { hydrateHomeData } from '@/lib/visual/hydrate-home'
import { normalizeVisualData } from '@/lib/visual/validate'

export const saveVisualPage: Endpoint = {
  path: '/visual-save',
  method: 'post',
  handler: async (req) => {
    if (!req.user)
      return Response.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    const origin = req.headers.get('origin')
    let sameHost = false
    try {
      sameHost = Boolean(
        origin && new URL(origin).host === req.headers.get('host'),
      )
    } catch {
      /* Invalid origins are rejected below. */
    }
    if (
      origin &&
      !sameHost &&
      origin !== new URL(req.url!).origin &&
      origin !== req.payload.config.serverURL
    )
      return Response.json(
        { error: '허용되지 않은 요청입니다.' },
        { status: 403 },
      )
    const body = (await req.json!()) as {
      id?: number
      updatedAt?: string
      status?: string
      data?: VisualData
    }
    if (!body.data?.root?.props || !Array.isArray(body.data.content))
      return Response.json(
        { error: '페이지 데이터를 확인하세요.' },
        { status: 400 },
      )
    const visualContent = await normalizeVisualData(body.data, req)
    const settings = visualContent.root.props!
    if (
      !settings.title?.trim() ||
      !settings.slug ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(settings.slug)
    )
      return Response.json(
        {
          error:
            '페이지 설정에서 제목과 URL 이름(영문 소문자·숫자·하이픈)을 입력하세요.',
        },
        { status: 400 },
      )
    if (!['draft', 'published'].includes(body.status || ''))
      return Response.json(
        { error: '저장 상태를 확인하세요.' },
        { status: 400 },
      )
    let previous: PageDocument | undefined
    if (body.id !== undefined) {
      if (!Number.isInteger(body.id) || body.id < 1)
        return Response.json({ error: '페이지를 확인하세요.' }, { status: 400 })
      previous = await req.payload.findByID({
        collection: 'pages',
        id: body.id,
        depth: 0,
        draft: true,
        overrideAccess: false,
        req,
      })
      if (previous.updatedAt !== body.updatedAt)
        return Response.json(
          {
            error:
              '다른 곳에서 페이지가 수정되었습니다. 이 화면의 내용을 복사한 뒤 새로고침해 최신 버전을 확인하세요.',
          },
          { status: 409 },
        )
    }
    const data = {
      pageType: settings.pageType || 'page',
      systemKey: settings.systemKey || null,
      postCategory:
        settings.pageType === 'post' && settings.postCategory
          ? Number(settings.postCategory)
          : null,
      title: settings.title.trim(),
      featuredImage: settings.featuredImage?.id || null,
      slug: settings.slug,
      category: settings.category,
      layoutType: settings.layoutType,
      tags: settings.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .map((tag) => ({ tag })),
      seo: {
        ...previous?.seo,
        metaTitle: settings.metaTitle,
        metaDescription: settings.metaDescription,
        ogImage: settings.ogImage?.id || null,
      },
      visualContent,
      _status: body.status as 'draft' | 'published',
    }
    const result = previous
      ? await req.payload.update({
          collection: 'pages',
          id: previous.id,
          data,
          draft: body.status === 'draft',
          overrideAccess: false,
          overrideLock: false,
          req,
        })
      : await req.payload.create({
          collection: 'pages',
          data,
          draft: body.status === 'draft',
          overrideAccess: false,
          req,
        })
    return Response.json({
      id: result.id,
      updatedAt: result.updatedAt,
      status: body.status,
      slug: result.slug,
      data: await hydrateHomeData(
        req.payload,
        result.visualContent as unknown as VisualData,
      ),
    })
  },
}
