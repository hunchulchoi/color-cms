import Link from 'next/link'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { cms, findColors } from '@/lib/content'
import { ColorCard } from '@/components/ColorCard'
import { StoryCard } from '@/components/StoryCard'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const payload = await cms()
  const [colors, stories, galleries] = await Promise.all([
    findColors(),
    payload.find({
      collection: 'pages',
      overrideAccess: false,
      limit: 3,
      depth: 0,
      sort: '-createdAt',
      where: { category: { not_in: ['안내', '아카이브 소개'] } },
    }),
    payload.count({ collection: 'galleries', overrideAccess: false }),
  ])
  return (
    <main>
      <section className="home-hero shell">
        <div className="hero-copy">
          <span className="eyebrow">
            <i />
            AN ARCHIVE OF EVERYDAY COLORS
          </span>
          <h1>
            모든 색에는
            <br />
            이야기가 있습니다<span className="accent-dot">.</span>
          </h1>
          <p>
            지나치는 풍경에서, 오래 기억한 순간에서.
            <br />
            당신의 일상을 닮은 색을 발견해보세요.
          </p>
          <div className="hero-actions">
            <Link href="/dictionary" className="button">
              컬러 사전 둘러보기 <ArrowRight size={17} />
            </Link>
            <Link href="/my-color" className="text-link">
              나의 색 만나기 <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="hero-footnote">
            <span>EXPLORE · FEEL · COLLECT</span>
            <span>우리의 일상은 수많은 색으로 쓰입니다.</span>
          </div>
        </div>
        <div
          className="hero-art"
          aria-label="세이지 그린, 버터 옐로, 피치 컬러가 겹쳐진 추상 컬러 아트"
        >
          <div className="art-grid" />
          <div className="art-disc disc-green" />
          <div className="art-disc disc-yellow" />
          <div className="art-disc disc-peach" />
          <div className="art-label label-green">
            SAGE GREEN<small>#A8B3A0</small>
          </div>
          <div className="art-label label-peach">
            PEACH DUST<small>#D9A38F</small>
          </div>
          <div className="art-caption">
            <span>FIELD NOTES / 001</span>
            <span>Colors live everywhere.</span>
          </div>
        </div>
      </section>
      <div className="archive-strip">
        <div className="shell">
          <span>오늘의 시선</span>
          <p>색은 눈으로 보는 풍경이자, 마음으로 기억하는 감각입니다.</p>
          <span className="strip-star" aria-hidden="true">
            ✳
          </span>
        </div>
      </div>
      <section className="shell home-section">
        <div className="section-top">
          <div>
            <span className="eyebrow">THE COLOR DICTIONARY</span>
            <h2>마음에 남는 색을 모았습니다.</h2>
          </div>
          <Link className="text-link" href="/dictionary">
            모든 색 보기 <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="color-grid home-colors">
          {colors.docs.slice(0, 6).map((color, index) => (
            <ColorCard key={color.id} color={color} index={index} />
          ))}
        </div>
        <div className="archive-counts">
          <span>
            <strong>{colors.totalDocs}</strong>가지 컬러의 기록
          </span>
          <span>
            <strong>{stories.totalDocs}</strong>편의 색 이야기
          </span>
          <span>
            <strong>{galleries.totalDocs}</strong>개의 컬러 장면
          </span>
        </div>
      </section>
      <section className="quiz-feature">
        <div className="shell quiz-feature-inner">
          <div className="feature-art" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div>
            <span className="eyebrow">A LITTLE JOURNEY TO YOURSELF</span>
            <h2>
              오늘의 나를,
              <br />
              색으로 기록한다면.
            </h2>
            <p>
              두 가지 질문, 그리고 하나의 컬러.
              <br />
              지금 당신의 마음이 머무는 색을 만나보세요.
            </p>
            <Link className="button" href="/my-color">
              나의 컬러 찾기 <ArrowUpRight size={17} />
            </Link>
          </div>
          <span className="feature-index">02 — YOUR COLOR</span>
        </div>
      </section>
      <section className="shell home-section">
        <div className="section-top">
          <div>
            <span className="eyebrow">THE COLOR JOURNAL</span>
            <h2>색을 읽는 새로운 시선.</h2>
          </div>
          <Link className="text-link" href="/stories">
            모든 이야기 <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="story-grid">
          {stories.docs.map((page, index) => (
            <StoryCard key={page.id} page={page} index={index} />
          ))}
        </div>
      </section>
      <section className="shell gallery-invitation">
        <span className="eyebrow">COLLECT YOUR MOMENTS</span>
        <div>
          <h2>당신은 어떤 색을 기억하나요?</h2>
          <Link className="text-link" href="/gallery">
            컬러 갤러리 둘러보기 <ArrowUpRight size={20} />
          </Link>
        </div>
        <p>흩어진 장면이 모여, 새로운 영감이 되는 공간.</p>
      </section>
    </main>
  )
}
