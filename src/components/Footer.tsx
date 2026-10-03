import Link from 'next/link'
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Link className="footer-logo" href="/">
            색의 기록<span>COLOR ARCHIVE</span>
          </Link>
          <p>당신의 일상에, 새로운 색의 시선.</p>
        </div>
        <nav aria-label="보조 메뉴">
          <Link href="/pages/about">아카이브 소개</Link>
          <Link href="/pages/faq">자주 묻는 질문</Link>
          <Link href="/pages/use-guide">이용 안내</Link>
          <Link href="/pages/sitemap">아카이브 길잡이</Link>
          <Link href="/admin">콘텐츠 관리</Link>
          <Link className="demo-login" href="/demo-login">
            데모 로그인
          </Link>
        </nav>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} COLOR ARCHIVE</span>
        <Link href="/pages/color-guide">컬러 안내</Link>
        <span>Made of moments, collected in color.</span>
      </div>
    </footer>
  )
}
