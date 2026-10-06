import { findColors, findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { DictionarySearch } from '@/components/DictionarySearch'
import { systemMetadata } from '@/lib/site'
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
  searchParams: Promise<{ q?: string }>
}) {
  const params = await searchParams
  const screen = await findSystemPage('dictionary')
  if (screen?.visualContent) return <SystemScreen page={screen} />
  const query = typeof params.q === 'string' ? params.q.slice(0, 80) : ''
  const initial = await findColors(query)
  return (
    <main className="shell page-main">
      <div className="page-heading">
        <span className="eyebrow">THE COLOR DICTIONARY</span>
        <h1>색을 찾는 새로운 방법.</h1>
        <p>
          이름으로, 감각으로, 마음에 떠오른 한 단어로.
          <br />
          당신이 찾는 색의 이야기를 만나보세요.
        </p>
        <span className="page-index">01 — DICTIONARY</span>
      </div>
      <DictionarySearch key={query} initial={initial} initialQuery={query} />
    </main>
  )
}
