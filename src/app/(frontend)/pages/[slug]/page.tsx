import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cms } from '@/lib/content'
import { PageBlocks } from '@/components/PageBlocks'
import { VisualContent } from '@/components/VisualContent'
import type { VisualData } from '@/lib/visual/types'
export const revalidate = 60
async function pageBySlug(slug: string) {
  const payload = await cms()
  const pages = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return pages.docs[0] || null
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const page = await pageBySlug((await params).slug)
  return {
    title: page
      ? `${page.seo?.metaTitle || page.title} | 색의 기록`
      : '페이지를 찾을 수 없습니다',
    description: page?.seo?.metaDescription || undefined,
    openGraph: {
      images:
        typeof page?.seo?.ogImage === 'object' && page.seo.ogImage?.url
          ? [{ url: page.seo.ogImage.url }]
          : [],
    },
  }
}
export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const page = await pageBySlug((await params).slug)
  if (!page) notFound()
  return (
    <main className={`shell content-page ${page.layoutType}`}>
      <div className="breadcrumb">
        <Link href="/">홈</Link>
        <span>/</span>
        <span>{page.category || '아카이브'}</span>
      </div>
      <header className="content-heading">
        <span className="eyebrow">{page.category || 'JOURNAL'}</span>
        <h1>{page.title}</h1>
        {page.tags?.length ? (
          <div className="aliases">
            {page.tags.map((item) => (
              <span key={item.id || item.tag}>{item.tag}</span>
            ))}
          </div>
        ) : null}
      </header>
      {page.visualContent ? (
        <VisualContent data={page.visualContent as unknown as VisualData} />
      ) : (
        <PageBlocks blocks={page.blocks} />
      )}
      <div className="detail-return">
        <Link className="text-link" href="/stories">
          ← 색의 이야기 둘러보기
        </Link>
        <Link className="text-link" href="/dictionary">
          컬러 사전 ↗
        </Link>
      </div>
    </main>
  )
}
