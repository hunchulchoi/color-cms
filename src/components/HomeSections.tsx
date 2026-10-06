import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type {
  HomeBase,
  HomeHeroSettings,
  HomeStripSettings,
  HomeCollectionSettings,
  HomePromotionSettings,
  HomeCollectionData,
} from '@/lib/visual/home'
import {
  resolveNavigationLink,
  type NavigationLink,
} from '@/lib/navigation-model'
import { mediaSrc } from '@/lib/media'
import { ColorCard } from './ColorCard'
import { StoryCard } from './StoryCard'
import { GalleryExperience } from './GalleryExperience'

function style(settings: HomeBase): React.CSSProperties {
  return {
    backgroundColor: settings.backgroundColor,
    color: settings.textColor,
    ...(settings.textColor.toLowerCase() !== '#292d28'
      ? { '--home-custom-color': settings.textColor }
      : {}),
  } as React.CSSProperties
}
function HomeButton({
  item,
  className = 'text-link',
  primary = false,
  iconSize = 16,
}: {
  item: NavigationLink
  className?: string
  primary?: boolean
  iconSize?: number
}) {
  const link = resolveNavigationLink(item, 0)
  return link ? (
    <Link
      href={link.href}
      className={className}
      target={link.newTab ? '_blank' : undefined}
      rel={link.newTab ? 'noopener noreferrer' : undefined}
    >
      {link.label}
      {primary ? <ArrowRight size={17} /> : <ArrowUpRight size={iconSize} />}
    </Link>
  ) : null
}
export function HomeHero({ settings: s }: { settings: HomeHeroSettings }) {
  if (s.visible === 'hide') return null
  return (
    <section
      className={`home-managed home-spacing-${s.spacing}`}
      style={style(s)}
    >
      <div className="home-hero shell">
        <div className="hero-copy">
          <span className="eyebrow">
            <i />
            {s.eyebrow}
          </span>
          <h1>
            {s.headline}
            <span className="accent-dot">{s.punctuation}</span>
          </h1>
          <p>{s.subtitle}</p>
          <div className="hero-actions">
            <HomeButton item={s.primary} className="button" primary />
            <HomeButton item={s.secondary} />
          </div>
          <div className="hero-footnote">
            <span>{s.footnoteLabel}</span>
            <span>{s.footnoteText}</span>
          </div>
        </div>
        <div
          className="hero-art"
          style={{ backgroundColor: s.artBackgroundColor }}
        >
          {s.visual === 'image' && s.image ? (
            <Image
              src={mediaSrc(s.image)}
              alt={s.image.alt}
              fill
              priority
              sizes="(max-width: 700px) 90vw, 50vw"
              style={{ objectFit: s.imageFit }}
            />
          ) : (
            <>
              <div className="art-grid" />
              <div
                role="img"
                aria-label={`${s.greenLabel} ${s.greenColor}, ${s.yellowColor}, ${s.peachLabel} ${s.peachColor} 컬러가 겹쳐진 추상 컬러 아트`}
              >
                <div
                  className="art-disc disc-green"
                  style={{ backgroundColor: s.greenColor }}
                />
                <div
                  className="art-disc disc-yellow"
                  style={{ backgroundColor: s.yellowColor }}
                />
                <div
                  className="art-disc disc-peach"
                  style={{ backgroundColor: s.peachColor }}
                />
              </div>
              <div className="art-label label-green">
                {s.greenLabel}
                <small>{s.greenColor}</small>
              </div>
              <div className="art-label label-peach">
                {s.peachLabel}
                <small>{s.peachColor}</small>
              </div>
              <div className="art-caption">
                <span>{s.artCaption}</span>
                <span>{s.artNote}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
export function HomeStrip({ settings: s }: { settings: HomeStripSettings }) {
  if (s.visible === 'hide') return null
  return (
    <div
      className={`archive-strip home-managed home-spacing-${s.spacing}`}
      style={style(s)}
    >
      <div className="shell">
        <span>{s.label}</span>
        <p>{s.description}</p>
        <span className="strip-star" aria-hidden="true">
          {s.symbol}
        </span>
      </div>
    </div>
  )
}
export function HomeCollection({
  settings: s,
  data,
  preview = false,
  error = '',
}: {
  settings: HomeCollectionSettings
  data?: HomeCollectionData
  preview?: boolean
  error?: string
}) {
  if (s.visible === 'hide') return null
  const empty =
    data &&
    !(s.kind === 'colors'
      ? data.colors.length
      : s.kind === 'posts'
        ? data.posts.length
        : data.galleries.length)
  return (
    <section
      className={`home-managed home-spacing-${s.spacing}`}
      style={style(s)}
    >
      <div className="shell home-section">
        <div className="section-top">
          <div>
            <span className="eyebrow">{s.eyebrow}</span>
            <h2>{s.title}</h2>
            {s.description && (
              <p className="home-section-description">{s.description}</p>
            )}
          </div>
          <HomeButton item={s.link} />
        </div>
        {preview && data?.missingIDs.length ? (
          <p className="home-reference-warning" role="alert">
            삭제되거나 미발행된 선택 항목 {data.missingIDs.length}개는 공개
            목록에서 제외됩니다. 선택 목록을 정리한 뒤 발행하세요.
          </p>
        ) : null}
        {error && <p role="alert">{error}</p>}
        {!data && !error && <p role="status">공개 콘텐츠를 불러오는 중…</p>}
        {empty && (
          <div className="empty-state">
            <p>{s.emptyText}</p>
          </div>
        )}
        {s.kind === 'colors' && (
          <div className="color-grid home-colors">
            {data?.colors.map((color, index) => (
              <ColorCard key={color.id} color={color} index={index} />
            ))}
          </div>
        )}
        {s.kind === 'posts' && (
          <div className="story-grid">
            {data?.posts.map((page, index) => (
              <StoryCard key={page.id} page={page} index={index} />
            ))}
          </div>
        )}
        {s.kind === 'gallery' && data && !empty && (
          <GalleryExperience
            galleries={data.galleries}
            categories={[]}
            showFilters={false}
            emptyText={s.emptyText}
          />
        )}
        {s.showCounts === 'show' && data && (
          <div className="archive-counts">
            <span>
              <strong>{data.counts.colors}</strong>가지 컬러의 기록
            </span>
            <span>
              <strong>{data.counts.posts}</strong>편의 색 이야기
            </span>
            <span>
              <strong>{data.counts.galleries}</strong>개의 컬러 장면
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
export function HomePromotion({
  settings: s,
}: {
  settings: HomePromotionSettings
}) {
  if (s.visible === 'hide') return null
  if (s.variant === 'gallery')
    return (
      <section
        className={`home-managed home-spacing-${s.spacing}`}
        style={style(s)}
      >
        <div className="shell gallery-invitation">
          <span className="eyebrow">{s.eyebrow}</span>
          <div>
            <h2>{s.title}</h2>
            <HomeButton item={s.link} iconSize={20} />
          </div>
          <p>{s.description}</p>
        </div>
      </section>
    )
  return (
    <section
      className={`quiz-feature home-managed home-spacing-${s.spacing}`}
      style={style(s)}
    >
      <div className="shell quiz-feature-inner">
        {s.image ? (
          <div className="home-promotion-image">
            <Image
              src={mediaSrc(s.image)}
              alt={s.image.alt}
              width={s.image.width || 800}
              height={s.image.height || 600}
              sizes="(max-width: 700px) 90vw, 50vw"
            />
          </div>
        ) : (
          <div className="feature-art" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        )}
        <div>
          <span className="eyebrow">{s.eyebrow}</span>
          <h2>{s.title}</h2>
          <p>{s.description}</p>
          <HomeButton item={s.link} className="button" iconSize={17} />
        </div>
        {s.indexLabel && <span className="feature-index">{s.indexLabel}</span>}
      </div>
    </section>
  )
}
