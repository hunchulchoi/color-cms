import { findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { FeatureServer } from '@/components/FeatureServer'
import { ScreenHeadingView } from '@/components/ScreenHeadingView'
import { SCREEN_HEADINGS } from '@/lib/screen-heading'
import { screenRequest } from '@/lib/dictionary-ui'
import { listingUI } from '@/lib/listing-ui'
import { FEATURE_DEFAULTS } from '@/lib/visual/features'
import { systemMetadata } from '@/lib/site'
export const revalidate = 60
export function generateMetadata() {
  return systemMetadata(
    'stories',
    '색의 이야기',
    '일상의 장면에서 발견한 색에 관한 이야기.',
  )
}
export default async function ListingPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; category?: string }>
}) {
  const request = screenRequest(await searchParams)
  const screen = await findSystemPage('stories')
  if (screen?.visualContent)
    return <SystemScreen page={screen} request={request} />
  return (
    <main className="shell page-main">
      <ScreenHeadingView {...SCREEN_HEADINGS.stories} />
      <FeatureServer
        kind="PostFeed"
        settings={{
          ...FEATURE_DEFAULTS,
          listingUI: listingUI(undefined, 'PostFeed'),
        }}
        request={request}
      />
    </main>
  )
}
