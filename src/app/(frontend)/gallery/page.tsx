import { cms } from '@/lib/content'
import { GalleryExperience } from '@/components/GalleryExperience'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: '컬러 갤러리 | 색의 기록',
  description: '일상과 자연, 컬러 스터디에서 발견한 색의 장면들.',
}
export default async function GalleryPage() {
  const payload = await cms()
  const [galleries, categories] = await Promise.all([
    payload.find({
      collection: 'galleries',
      overrideAccess: false,
      limit: 100,
      depth: 1,
      sort: '-createdAt',
    }),
    payload.find({
      collection: 'gallery-categories',
      overrideAccess: false,
      limit: 100,
      sort: 'title',
    }),
  ])
  return (
    <main className="shell page-main">
      <div className="page-heading">
        <span className="eyebrow">COLORS, COLLECTED</span>
        <h1>장면 속에 머무는 색.</h1>
        <p>
          바라보고, 발견하고, 오래 기억하고 싶은 순간들.
          <br />
          우리의 시선이 모여 하나의 컬러 아카이브가 됩니다.
        </p>
        <span className="page-index">03 — GALLERY</span>
      </div>
      <GalleryExperience
        galleries={galleries.docs}
        categories={categories.docs}
      />
    </main>
  )
}
