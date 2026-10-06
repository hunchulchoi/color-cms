import Link from 'next/link'
import { findQuiz, findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { QuizExperience } from '@/components/QuizExperience'
import { systemMetadata } from '@/lib/site'
import { findQuizSettings } from '@/lib/quiz-settings'
export const revalidate = 60
export function generateMetadata() {
  return systemMetadata(
    'my-color',
    '나의 컬러 찾기',
    '두 번의 선택으로 지금의 당신을 닮은 색을 만나보세요.',
  )
}
export default async function QuizPage() {
  const screen = await findSystemPage('my-color')
  if (screen?.visualContent) return <SystemScreen page={screen} />
  const quiz = await findQuiz()
  const settings = await findQuizSettings()
  return quiz ? (
    <QuizExperience
      quiz={quiz}
      ui={settings.ui}
      introImage={settings.introImage}
      calculatingImage={settings.calculatingImage}
    />
  ) : (
    <main className="shell page-main">
      <div className="empty-state">
        <h1>{settings.ui.emptyTitle}</h1>
        <p>{settings.ui.emptyDescription}</p>
        <Link className="button" href="/dictionary">
          {settings.ui.emptyButton}
        </Link>
      </div>
    </main>
  )
}
