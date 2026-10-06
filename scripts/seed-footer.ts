import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import {
  DEFAULT_FOOTER,
  FOOTER_PAGE_LINKS,
  FOOTER_BOTTOM_LINKS,
} from '../src/lib/footer-model'

const payload = await getPayload({ config })
try {
  const current = await payload.findGlobal({
    slug: 'footer-settings',
    depth: 0,
    draft: true,
  })
  if (current.id) console.log('푸터 설정 유지: 기존 내용을 덮어쓰지 않습니다.')
  else {
    const result = await payload.find({
      collection: 'pages',
      depth: 0,
      limit: 5,
      where: {
        and: [
          {
            slug: {
              in: [...FOOTER_PAGE_LINKS, ...FOOTER_BOTTOM_LINKS].map(
                (item) => item.slug,
              ),
            },
          },
          { _status: { equals: 'published' } },
        ],
      },
    })
    const links = (items: readonly { slug: string; label: string }[]) =>
      items.map((item) => {
        const page = result.docs.find((page) => page.slug === item.slug)
        if (!page)
          throw new Error(
            `${item.label} 공개 페이지가 없습니다. 기존 링크를 먼저 정리하세요.`,
          )
        return {
          label: item.label,
          targetType: 'page' as const,
          page: page.id,
          visible: true,
          newTab: false,
        }
      })
    const req = await createLocalReq(
      { context: { disableRevalidation: true } },
      payload,
    )
    await payload.updateGlobal({
      slug: 'footer-settings',
      req,
      data: {
        ...DEFAULT_FOOTER,
        links: links(FOOTER_PAGE_LINKS),
        bottomLinks: links(FOOTER_BOTTOM_LINKS),
        extraLinks: [],
        _status: 'published',
      },
    })
    console.log('푸터 초기값 적용: 기존 안내 링크를 문서 ID로 연결')
  }
} finally {
  await payload.destroy()
}
