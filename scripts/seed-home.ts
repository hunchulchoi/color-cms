import { createLocalReq, getPayload } from 'payload'
import { isDeepStrictEqual } from 'node:util'
import config from '../src/payload.config'
import { defaultHomeData } from '../src/lib/visual/home-data'
import { createVisualConfig } from '../src/lib/visual/config'
import { FEATURE_DEFAULTS } from '../src/lib/visual/features'
import type { VisualData, VisualComponents } from '../src/lib/visual/types'

const payload = await getPayload({ config })
try {
  const req = await createLocalReq(
    { context: { disableRevalidation: true } },
    payload,
  )
  const result = await payload.find({
    collection: 'pages',
    draft: true,
    depth: 1,
    limit: 2,
    where: { systemKey: { equals: 'home' } },
  })
  if (result.docs.length > 1)
    throw new Error(
      '홈 기능 문서가 중복되어 있습니다. 기존 문서를 먼저 정리하세요.',
    )
  const home = result.docs[0]
  if (home) {
    const content = (home.visualContent as unknown as VisualData | null)
      ?.content
    const visualConfig = createVisualConfig()
    const original: VisualData['content'] = [
      {
        type: 'Hero',
        props: {
          ...(visualConfig.components.Hero
            .defaultProps as VisualComponents['Hero']),
          id: 'home-heading',
          headline: '모든 색에는 이야기가 있습니다.',
          subtitle:
            '지나치는 풍경에서, 오래 기억한 순간에서. 당신의 일상을 닮은 색을 발견해보세요.',
          backgroundColor: '#F7F6F2',
          padding: 0,
          headlineSize: 48,
        },
      },
      {
        type: 'ColorList',
        props: {
          ...FEATURE_DEFAULTS,
          id: 'home-colors',
          title: '마음에 남는 색을 모았습니다.',
          pageSize: 6,
        },
      },
      {
        type: 'PostFeed',
        props: {
          ...FEATURE_DEFAULTS,
          id: 'home-stories',
          title: '색을 읽는 새로운 시선.',
          pageSize: 3,
        },
      },
    ]
    if (home._status !== 'draft' || !isDeepStrictEqual(content, original)) {
      console.log('홈 유지: 기존 편집 또는 이전된 홈 내용을 덮어쓰지 않습니다.')
    } else {
      await payload.update({
        collection: 'pages',
        id: home.id,
        req,
        draft: true,
        data: { visualContent: defaultHomeData(home), _status: 'draft' },
      })
      console.log(
        '홈 초기 초안 이전: 기존 공개 디자인의 6개 섹션. 자동 발행하지 않습니다.',
      )
    }
  } else {
    const conflict = await payload.find({
      collection: 'pages',
      draft: true,
      depth: 0,
      limit: 1,
      where: { slug: { equals: 'home' } },
    })
    if (conflict.docs.length)
      throw new Error(
        'home 주소를 사용하는 기존 문서가 있습니다. 보존 후 별도로 정리하세요.',
      )
    await payload.create({
      collection: 'pages',
      req,
      draft: true,
      data: {
        title: '홈',
        slug: 'home',
        pageType: 'system',
        systemKey: 'home',
        layoutType: 'layout-hero-grid',
        visualContent: defaultHomeData(),
        _status: 'draft',
      },
    })
    console.log('홈 초기 초안 생성: 자동 발행하지 않습니다.')
  }
} finally {
  await payload.destroy()
}
