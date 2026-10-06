import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { cms } from '@/lib/content'
import { PageBlocks } from '@/components/PageBlocks'
import { VisualContent } from '@/components/VisualContent'
import type { VisualData } from '@/lib/visual/types'
import { pageCategoryTitle, pagePublicPath } from '@/lib/page-model'
import { mediaObject, mediaSrc } from '@/lib/media'
import { contentMetadata } from '@/lib/site'
export const revalidate = 60
async function pageBySlug(slug: string) {
  const payload = await cms()
  const pages = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    where: {
      and: [{ slug: { equals: slug } }, { pageType: { not_equals: 'system' } }],
    },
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
  const shareImage =
    mediaObject(page?.seo?.ogImage) || mediaObject(page?.featuredImage)
  return contentMetadata({
    title: page?.seo?.metaTitle || page?.title || '페이지를 찾을 수 없습니다',
    description: page?.seo?.metaDescription,
    image: shareImage,
    path: page ? pagePublicPath(page) : undefined,
  })
}
export default async function ContentPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const page = await pageBySlug((await params).slug)
  if (!page) notFound()
  const cover = mediaObject(page.featuredImage)
  return (
    <main className={`shell content-page ${page.layoutType}`}>
      <div className="breadcrumb">
        <Link href="/">홈</Link>
        <span>/</span>
        <span>{pageCategoryTitle(page) || '아카이브'}</span>
      </div>
      <header className="content-heading">
        <span className="eyebrow">{pageCategoryTitle(page) || 'JOURNAL'}</span>
        <h1>{page.title}</h1>
        {page.tags?.length ? (
          <div className="aliases">
            {page.tags.map((item) => (
              <span key={item.id || item.tag}>{item.tag}</span>
            ))}
          </div>
        ) : null}
      </header>
      {cover && (
        <figure className="content-cover">
          <Image
            src={mediaSrc(cover)}
            alt={cover.alt}
            width={cover.width || 1200}
            height={cover.height || 800}
            sizes="(max-width: 700px) 100vw, 1100px"
          />
        </figure>
      )}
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
