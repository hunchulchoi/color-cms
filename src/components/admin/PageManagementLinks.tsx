import Link from 'next/link'

const listPath = (pageType: string) =>
  `/admin/collections/pages?${new URLSearchParams({ 'where[pageType][equals]': pageType })}`

export function PageManagementLinks() {
  return (
    <nav
      aria-label="페이지와 포스트 관리"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}
    >
      <Link href="/admin/collections/pages?where[systemKey][equals]=home">
        홈 편집
      </Link>
      <Link href={listPath('system')}>기능 화면</Link>
      <Link href="/admin/collections/pages?where[systemKey][equals]=dictionary">
        사전 화면 편집
      </Link>
      <Link href="/admin/collections/dictionary">사전 항목 관리</Link>
      <Link href={listPath('page')}>일반 페이지</Link>
      <Link href={listPath('post')}>포스트</Link>
      <Link href="/admin/collections/pages/create?pageType=page">
        + 일반 페이지 만들기
      </Link>
      <Link href="/admin/collections/pages/create?pageType=post">
        + 포스트 만들기
      </Link>
      <Link href="/admin/collections/post-categories">카테고리 관리</Link>
    </nav>
  )
}
