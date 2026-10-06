import { isDeepStrictEqual } from 'node:util'
import type { Page } from '@/payload-types'
import { SCREEN_HEADINGS } from '../screen-heading'
import { FEATURE_DEFAULTS } from './features'
import { listingUI } from '../listing-ui'
import type { VisualData, VisualComponents } from './types'
type Key = 'gallery' | 'stories'
export function listingScreenData(
  key: Key,
  root: VisualData['root'],
): VisualData {
  const kind = key === 'gallery' ? 'GalleryFeed' : 'PostFeed'
  return {
    root,
    content: [
      {
        type: 'ScreenHeading',
        props: { ...SCREEN_HEADINGS[key], id: `${key}-heading` },
      },
      {
        type: kind,
        props: {
          ...FEATURE_DEFAULTS,
          listingUI: listingUI(undefined, kind),
          categoryOrder: '',
          id: `${key}-feature`,
        },
      },
    ],
  }
}
export function upgradeListingDraft(
  page: Partial<Page>,
  key: Key,
  hero: Partial<VisualComponents['Hero']>,
): VisualData | null {
  const data = page.visualContent as VisualData | undefined
  const original = [
    {
      type: 'Hero',
      props: {
        ...hero,
        id: `${key}-heading`,
        headline: SCREEN_HEADINGS[key].headline,
        subtitle: SCREEN_HEADINGS[key].subtitle.replace('\n', ' '),
        backgroundColor: '#F7F6F2',
        padding: 0,
        headlineSize: 48,
      },
    },
    {
      type: key === 'gallery' ? 'GalleryFeed' : 'PostFeed',
      props: { ...FEATURE_DEFAULTS, id: `${key}-feature` },
    },
  ]
  if (
    page._status !== 'draft' ||
    page.systemKey !== key ||
    !data ||
    !isDeepStrictEqual(data.content, original)
  )
    return null
  return listingScreenData(key, data.root)
}
