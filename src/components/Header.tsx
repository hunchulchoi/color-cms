import Link from 'next/link'
const navigation = [
  { href: '/dictionary', label: '컬러 사전' },
  { href: '/my-color', label: '나의 컬러 찾기' },
  { href: '/gallery', label: '컬러 갤러리' },
  { href: '/stories', label: '색의 이야기' },
]
export function Header() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="wordmark" href="/" aria-label="색의 기록 홈">
          <span className="logo-symbol" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            색의 기록<small>COLOR ARCHIVE</small>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="주 메뉴">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <details className="mobile-menu">
          <summary aria-label="메뉴 열기">
            메뉴 <span aria-hidden="true">＋</span>
          </summary>
          <nav aria-label="모바일 주 메뉴">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
        <Link href="/my-color" className="header-cta">
          나의 색 만나기 <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  )
}
