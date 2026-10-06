import { isDeepStrictEqual } from 'node:util'
import type { Page } from '@/payload-types'
import { FEATURE_DEFAULTS } from './features'
import { DICTIONARY_UI } from '../dictionary-ui'
import { SCREEN_HEADINGS } from '../screen-heading'
import type { VisualData, VisualComponents } from './types'

export function dictionaryScreenData(root: VisualData['root']): VisualData {
  return {
    root,
    content: [
      {
        type: 'ScreenHeading',
        props: { ...SCREEN_HEADINGS.dictionary, id: 'dictionary-heading' },
      },
      {
        type: 'ColorSearch',
        props: {
          ...FEATURE_DEFAULTS,
          dictionaryUI: { ...DICTIONARY_UI },
          id: 'dictionary-feature',
        },
      },
    ],
  }
}
export function upgradeDictionaryDraft(
  page: Partial<Page>,
  hero: Partial<VisualComponents['Hero']>,
): VisualData | null {
  const data = page.visualContent as VisualData | undefined
  const original = [
    {
      type: 'Hero',
      props: {
        ...hero,
        id: 'dictionary-heading',
        headline: '색을 찾는 새로운 방법.',
        subtitle:
          '이름으로, 감각으로, 마음에 떠오른 한 단어로. 당신이 찾는 색의 이야기를 만나보세요.',
        backgroundColor: '#F7F6F2',
        padding: 0,
        headlineSize: 48,
      },
    },
    {
      type: 'ColorSearch',
      props: { ...FEATURE_DEFAULTS, id: 'dictionary-feature' },
    },
  ]
  if (
    page._status !== 'draft' ||
    !data ||
    !isDeepStrictEqual(data.content, original)
  )
    return null
  return dictionaryScreenData(data.root)
}
