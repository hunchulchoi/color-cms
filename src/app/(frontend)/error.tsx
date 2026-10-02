'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="shell page-main">
      <div className="empty-state" role="alert">
        <h1>기록을 불러오지 못했어요.</h1>
        <p>잠시 후 다시 시도해주세요.</p>
        <button className="button" onClick={reset}>
          다시 불러오기
        </button>
      </div>
    </main>
  )
}
