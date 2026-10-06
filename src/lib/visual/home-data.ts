import type { Page } from '@/payload-types'
import type { VisualData } from './types'
import { defaultHomeContent } from './home'
import { settingsFromPage } from './legacy'
export function defaultHomeData(page?: Partial<Page>): VisualData {
  return {
    root: {
      props: settingsFromPage({
        title: '홈',
        slug: 'home',
        pageType: 'system',
        systemKey: 'home',
        layoutType: 'layout-hero-grid',
        ...page,
      }),
    },
    content: defaultHomeContent() as VisualData['content'],
  }
}
