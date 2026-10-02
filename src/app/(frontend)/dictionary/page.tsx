import { findColors } from '@/lib/content'
import { DictionarySearch } from '@/components/DictionarySearch'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: '컬러 사전 | 색의 기록',
  description: '색 이름, 키워드와 초성으로 나만의 컬러를 찾아보세요.',
}
export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const params = await searchParams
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
