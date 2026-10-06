import type { Dictionary } from '@/payload-types'
export const QUIZ_UI = {
  eyebrow: 'FIND YOUR COLOR',
  orbitText: 'YOU\nIN COLOR',
  introEyebrow: 'TWO QUESTIONS. ONE COLOR.',
  introTitle: '지금의 당신은,\n어떤 색인가요?',
  introDescription:
    '가장 마음이 가는 장면을 골라보세요.\n두 번의 작은 선택 끝에, 당신을 닮은 색이 기다립니다.',
  startLabel: '나의 컬러 찾기',
  introNote: '약 30초 · 정답 없는 취향의 기록',
  restartLabel: '처음부터',
  previousLabel: '이전 질문',
  progressLabel: 'QUESTION {step} / 02',
  instruction: '생각보다 감각을 따라, 하나를 선택해주세요.',
  calculatingTitle: '당신의 장면을 색으로 담고 있어요.',
  calculatingDescription: '서로 다른 선택이 만나, 하나의 색이 됩니다.',
  disclaimer: '이 퀴즈는 컬러 취향을 탐색하는 가벼운 경험입니다.',
  emptyTitle: '새로운 컬러 경험을 준비하고 있어요.',
  emptyDescription:
    '질문과 결과를 기록하는 중입니다. 그동안 컬러 사전을 둘러보세요.',
  emptyButton: '컬러 사전 둘러보기',
  resultEyebrow: 'YOUR COLOR, YOUR MOMENT',
  resultTitle: '지금의 당신을 닮은 색.',
  resultSwatchLabel: 'COLOR ARCHIVE / YOUR COLOR',
  resultColorLabel: '당신의 컬러는',
  resultMetaTitle: '나의 컬러는 {color}',
  resultDescription: '{message}',
  resultReadLabel: '이 색의 이야기 읽기 ↗',
  retryLabel: '다시 해보기 ↺',
  resultDisclaimer: '오늘의 취향은 내일 또 다른 색이 될 수 있어요.',
  shareLabel: '나의 색 공유하기',
  sharedText: '공유했습니다.',
  copiedText: '결과 링크를 복사했습니다.',
  shareError: '공유하지 못했습니다. 주소창의 링크를 복사해주세요.',
}
export type QuizUI = typeof QUIZ_UI
export const QUIZ_LABELS: Record<keyof QuizUI, string> = {
  eyebrow: '퀴즈 상단 작은 문구',
  orbitText: '시작 컬러 아트 문구',
  introEyebrow: '시작 작은 소개',
  introTitle: '시작 제목',
  introDescription: '시작 소개',
  startLabel: '시작 버튼',
  introNote: '소요시간 안내',
  restartLabel: '처음부터 버튼',
  previousLabel: '이전 질문 버튼',
  progressLabel: '질문 진행 안내 ({step} 사용)',
  instruction: '선택 안내',
  calculatingTitle: '분석 제목',
  calculatingDescription: '분석 소개',
  disclaimer: '퀴즈 하단 안내',
  emptyTitle: '운영 퀴즈 없음 제목',
  emptyDescription: '운영 퀴즈 없음 설명',
  emptyButton: '사전 이동 버튼',
  resultEyebrow: '결과 작은 제목',
  resultTitle: '결과 제목',
  resultSwatchLabel: '결과 컬러칩 문구',
  resultColorLabel: '결과 컬러명 안내',
  resultMetaTitle: '결과 검색·공유 제목 ({color} 사용)',
  resultDescription:
    '결과 본문·검색·공유 설명 ({message}, {color}, {hex} 사용)',
  resultReadLabel: '상세 이동 버튼',
  retryLabel: '다시 하기 버튼',
  resultDisclaimer: '결과 하단 안내',
  shareLabel: '공유 버튼',
  sharedText: '공유 성공 안내',
  copiedText: '링크 복사 완료 안내',
  shareError: '공유 오류 안내',
}
export function quizUI(value?: unknown): QuizUI {
  if (value == null) return { ...QUIZ_UI }
  if (typeof value !== 'object' || Array.isArray(value))
    throw new Error('퀴즈 화면 문구를 확인하세요.')
  const input = value as Record<string, unknown>
  const result = { ...QUIZ_UI }
  for (const key of Object.keys(QUIZ_UI) as (keyof QuizUI)[]) {
    if (input[key] === undefined) continue
    const text = input[key]
    const max = key.endsWith('Description')
      ? 500
      : key.endsWith('Title')
        ? 200
        : 160
    if (typeof text !== 'string' || text.length > max)
      throw new Error(`${QUIZ_LABELS[key]}: ${max}자 이하로 입력하세요.`)
    result[key] = text.trim() || QUIZ_UI[key]
  }
  return result
}
export function quizText(
  template: string,
  values: Partial<Record<'color' | 'hex' | 'message' | 'step', string>>,
): string {
  return template.replace(
    /\{(color|hex|message|step)\}/g,
    (token, key: keyof typeof values) => values[key] ?? token,
  )
}
export function quizResultCopy(
  ui: QuizUI,
  color: Pick<Dictionary, 'term' | 'colorCode'>,
  message: string,
) {
  const values = { color: color.term, hex: color.colorCode.hex, message }
  return {
    title: quizText(ui.resultMetaTitle, values),
    message: quizText(ui.resultDescription, values),
  }
}
