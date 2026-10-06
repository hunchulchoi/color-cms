import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import { SYSTEM_PAGES, type SystemPageKey } from '../src/lib/page-model'
import { settingsFromPage } from '../src/lib/visual/legacy'
import { createVisualConfig } from '../src/lib/visual/config'
import { defaultHomeData } from '../src/lib/visual/home-data'
import { dictionaryScreenData } from '../src/lib/visual/dictionary-data'
import { listingScreenData } from '../src/lib/visual/listing-data'
import { FEATURE_DEFAULTS } from '../src/lib/visual/features'
import type { VisualData, VisualComponents } from '../src/lib/visual/types'

const payload = await getPayload({ config })
const req = await createLocalReq(
  { context: { disableRevalidation: true } },
  payload,
)
const visualConfig = createVisualConfig()
const screens = {
  home: {
    headline: '모든 색에는 이야기가 있습니다.',
    description:
      '지나치는 풍경에서, 오래 기억한 순간에서. 당신의 일상을 닮은 색을 발견해보세요.',
    feature: null,
  },
  dictionary: {
    headline: '색을 찾는 새로운 방법.',
    description:
      '이름으로, 감각으로, 마음에 떠오른 한 단어로. 당신이 찾는 색의 이야기를 만나보세요.',
    feature: 'ColorSearch',
  },
  'my-color': {
    headline: '나의 컬러 찾기',
    description: '두 번의 선택으로 지금의 당신을 닮은 색을 만나보세요.',
    feature: 'Quiz',
  },
  gallery: {
    headline: '장면 속에 머무는 색.',
    description:
      '바라보고, 발견하고, 오래 기억하고 싶은 순간들. 우리의 시선이 모여 하나의 컬러 아카이브가 됩니다.',
    feature: 'GalleryFeed',
  },
  stories: {
    headline: '색을 읽는 시간.',
    description:
      '익숙한 풍경도 다른 색으로 바라보면 새로운 이야기가 됩니다. 일상과 문화, 그리고 취향의 작은 기록들.',
    feature: 'PostFeed',
  },
} as const
try {
  for (const key of Object.keys(SYSTEM_PAGES) as SystemPageKey[]) {
    const existing = await payload.find({
      collection: 'pages',
      limit: 1,
      depth: 0,
      draft: true,
      where: { systemKey: { equals: key } },
    })
    if (existing.docs.length) {
      console.log(`유지: ${SYSTEM_PAGES[key].label}`)
      continue
    }
    const conflict = await payload.find({
      collection: 'pages',
      limit: 1,
      depth: 0,
      draft: true,
      where: { slug: { equals: key } },
    })
    if (conflict.docs.length)
      throw new Error(
        `${key} URL 이름을 사용하는 기존 문서가 있습니다. 기존 문서를 보존하고 별도로 정리하세요.`,
      )
    const screen = screens[key]
    const root = {
      props: settingsFromPage({
        pageType: 'system',
        systemKey: key,
        slug: key,
        title: SYSTEM_PAGES[key].label,
        layoutType: 'layout-hero-grid',
      }),
    }
    const content: VisualData['content'] = [
      {
        type: 'Hero',
        props: {
          ...(visualConfig.components.Hero
            .defaultProps as VisualComponents['Hero']),
          id: `${key}-heading`,
          headline: screen.headline,
          subtitle: screen.description,
          backgroundColor: '#F7F6F2',
          padding: 0,
          headlineSize: 48,
        },
      },
    ]
    if (screen.feature)
      content.push({
        type: screen.feature,
        props: { ...FEATURE_DEFAULTS, id: `${key}-feature` },
      })
    await payload.create({
      collection: 'pages',
      req,
      draft: true,
      data: {
        pageType: 'system',
        systemKey: key,
        slug: key,
        title: SYSTEM_PAGES[key].label,
        layoutType: 'layout-hero-grid',
        visualContent:
          key === 'home'
            ? defaultHomeData()
            : key === 'dictionary'
              ? dictionaryScreenData(root)
              : key === 'gallery' || key === 'stories'
                ? listingScreenData(key, root)
                : { root, content },
        _status: 'draft',
      },
    })
    console.log(
      `초안 생성: ${SYSTEM_PAGES[key].label} (공개 화면은 기존 상태 유지)`,
    )
  }
} finally {
  await payload.destroy()
}
