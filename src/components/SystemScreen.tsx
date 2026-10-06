import type { Page } from '@/payload-types'
import type { VisualData } from '@/lib/visual/types'
import { VisualContent } from './VisualContent'

export function SystemScreen({ page }: { page: Page }) {
  const data = page.visualContent as unknown as VisualData
  const hasHomeHeading =
    page.systemKey === 'home' &&
    data.content.some(
      (item) => item.type === 'HomeHero' && item.props.visible === 'show',
    )
  return (
    <main
      className={
        page.systemKey === 'home' ? 'home-system-screen' : 'shell page-main'
      }
    >
      {!hasHomeHeading && <h1 className="sr-only">{page.title}</h1>}
      <VisualContent data={data} />
    </main>
  )
}
