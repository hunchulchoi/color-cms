import { findColors, findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { DictionarySearch } from '@/components/DictionarySearch'
import { systemMetadata } from '@/lib/site'
import { screenRequest } from '@/lib/dictionary-ui'
import { SCREEN_HEADINGS } from '@/lib/screen-heading'
import { ScreenHeadingView } from '@/components/ScreenHeadingView'
export const revalidate = 60
export function generateMetadata() {
  return systemMetadata(
    'dictionary',
    '컬러 사전',
    '색 이름, 키워드와 초성으로 나만의 컬러를 찾아보세요.',
  )
}
export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const params = await searchParams
  const screen = await findSystemPage('dictionary')
  const request = screenRequest(params)
  if (screen?.visualContent)
    return <SystemScreen page={screen} request={request} />
  const query = request.query || ''
  const initial = await findColors(query, request.page)
  return (
    <main className="shell page-main">
      <ScreenHeadingView {...SCREEN_HEADINGS.dictionary} />
      <DictionarySearch
        key={`${query}:${request.page}`}
        initial={initial}
        initialQuery={query}
      />
    </main>
  )
}
