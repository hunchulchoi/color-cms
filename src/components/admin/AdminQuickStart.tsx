import Link from 'next/link'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import type { SanitizedPermissions } from 'payload'

const screens = [
  { key: 'home', title: '홈', description: '메인 화면과 콘텐츠 배치' },
  {
    key: 'dictionary',
    title: '컬러 사전',
    description: '사전 화면과 검색 구성',
  },
  {
    key: 'my-color',
    title: '나의 컬러 찾기',
    description: '시작·질문·결과 화면',
  },
  { key: 'gallery', title: '갤러리', description: '작품 목록과 화면 구성' },
  { key: 'stories', title: '이야기', description: '포스트 목록과 화면 구성' },
]

export function AdminQuickStart({
  permissions,
}: {
  permissions?: SanitizedPermissions
}) {
  if (!permissions?.collections?.pages?.read) return null

  return (
    <section className="admin-quick-start" aria-labelledby="admin-start-title">
      <header className="admin-quick-start__header">
        <div>
          <h1 id="admin-start-title">콘텐츠 관리</h1>
          <p>편집할 화면을 고르거나 아래 메뉴에서 콘텐츠를 관리하세요.</p>
        </div>
        <Link className="admin-site-link" href="/" target="_blank">
          사이트 보기 <ExternalLink size={15} aria-hidden="true" />
        </Link>
      </header>
      <nav className="admin-screen-grid" aria-label="화면 편집 바로가기">
        {screens.map((screen) => (
          <Link
            key={screen.key}
            className={`admin-screen-card admin-screen-card--${screen.key}`}
            href={`/admin/collections/pages?${new URLSearchParams({
              'where[systemKey][equals]': screen.key,
            })}`}
          >
            <div className="admin-screen-card__preview" aria-hidden="true">
              <div className="admin-screen-card__browser">
                <i />
                <i />
                <i />
              </div>
              <div className="admin-screen-card__art">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="admin-screen-card__label">
              <strong>{screen.title}</strong>
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
            <p>{screen.description}</p>
          </Link>
        ))}
      </nav>
    </section>
  )
}
