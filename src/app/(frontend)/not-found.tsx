import Link from 'next/link'
export default function NotFound() {
  return (
    <main className="shell page-main">
      <div className="empty-state">
        <span className="eyebrow">404 / A COLOR NOT YET FOUND</span>
        <h1>아직 기록되지 않은 페이지예요.</h1>
        <p>주소를 확인하거나 아카이브에서 새로운 색을 찾아보세요.</p>
        <Link className="button" href="/">
          홈으로 돌아가기 ↗
        </Link>
      </div>
    </main>
  )
}
