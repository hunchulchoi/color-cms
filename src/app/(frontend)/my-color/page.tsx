import Link from 'next/link'
import { findQuiz } from '@/lib/content'
import { QuizExperience } from '@/components/QuizExperience'
export const dynamic = 'force-dynamic'
export const metadata = {
  title: '나의 컬러 찾기 | 색의 기록',
  description: '두 번의 선택으로 지금의 당신을 닮은 색을 만나보세요.',
}
export default async function QuizPage() {
  const quiz = await findQuiz()
  return quiz ? (
    <QuizExperience quiz={quiz} />
  ) : (
    <main className="shell page-main">
      <div className="empty-state">
        <h1>새로운 컬러 경험을 준비하고 있어요.</h1>
        <p>질문과 결과를 기록하는 중입니다. 그동안 컬러 사전을 둘러보세요.</p>
        <Link className="button" href="/dictionary">
          컬러 사전 둘러보기
        </Link>
      </div>
    </main>
  )
}
