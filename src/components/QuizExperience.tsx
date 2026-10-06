'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import type { QuizModel } from '@/lib/quiz'
import { resultPath } from '@/lib/quiz'
type Step = 'intro' | 'q1' | 'q2' | 'calculating'
export function QuizExperience({
  quiz,
  embedded = false,
}: {
  quiz: QuizModel
  embedded?: boolean
}) {
  const Container = embedded ? 'section' : 'main'
  const router = useRouter()
  const reducedMotion = useReducedMotion()
  const [step, setStep] = useState<Step>('intro')
  const [q1, setQ1] = useState<string | null>(null)
  const [q2, setQ2] = useState<string | null>(null)
  const [switching, setSwitching] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const branch = quiz.options.find((option) => option.optionKey === q1)
  useEffect(() => {
    if (step !== 'intro') heading.current?.focus()
  }, [step])
  useEffect(() => {
    if (step !== 'q1' || !q1 || !switching) return
    const timer = setTimeout(
      () => {
        setStep('q2')
        setSwitching(false)
      },
      reducedMotion ? 0 : 400,
    )
    return () => clearTimeout(timer)
  }, [step, q1, switching, reducedMotion])
  useEffect(() => {
    if (step !== 'calculating' || !q1 || !q2) return
    const timer = setTimeout(
      () => router.push(resultPath(quiz.slug, q1, q2)),
      reducedMotion ? 0 : 1500,
    )
    return () => clearTimeout(timer)
  }, [step, q1, q2, quiz.slug, router, reducedMotion])
  const restart = () => {
    setQ1(null)
    setQ2(null)
    setSwitching(false)
    setStep('intro')
  }
  return (
    <Container className="quiz-main">
      <div className="shell quiz-shell">
        <div className="quiz-topline">
          <span className="eyebrow">FIND YOUR COLOR</span>
          {step !== 'intro' && (
            <button className="icon-text" onClick={restart}>
              <RotateCcw size={14} />
              처음부터
            </button>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            className={`quiz-panel quiz-${step}`}
            initial={reducedMotion ? false : { opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -35 }}
            transition={{ duration: 0.25 }}
            onAnimationComplete={() => {
              if (step !== 'intro') heading.current?.focus()
            }}
          >
            {step === 'intro' ? (
              <>
                <div className="quiz-orbit" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <span>
                    YOU
                    <br />
                    IN COLOR
                  </span>
                </div>
                <div className="quiz-intro-copy">
                  <span className="number-label">
                    TWO QUESTIONS. ONE COLOR.
                  </span>
                  <h1>
                    지금의 당신은,
                    <br />
                    어떤 색인가요?
                  </h1>
                  <p>
                    가장 마음이 가는 장면을 골라보세요.
                    <br />두 번의 작은 선택 끝에, 당신을 닮은 색이 기다립니다.
                  </p>
                  <button className="button" onClick={() => setStep('q1')}>
                    나의 컬러 찾기 <ArrowRight size={17} />
                  </button>
                  <span className="quiz-note">
                    약 30초 · 정답 없는 취향의 기록
                  </span>
                </div>
              </>
            ) : step === 'calculating' ? (
              <div className="quiz-calculating" role="status">
                <div className="color-loader" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <h2 ref={heading} tabIndex={-1}>
                  당신의 장면을 색으로 담고 있어요.
                </h2>
                <p>서로 다른 선택이 만나, 하나의 색이 됩니다.</p>
              </div>
            ) : (
              <>
                <div className="quiz-progress">
                  <span>QUESTION {step === 'q1' ? '01' : '02'} / 02</span>
                  <div>
                    <i style={{ width: step === 'q1' ? '50%' : '100%' }} />
                  </div>
                </div>
                {step === 'q2' && (
                  <button
                    className="icon-text back-question"
                    onClick={() => {
                      setQ1(null)
                      setQ2(null)
                      setStep('q1')
                    }}
                  >
                    <ArrowLeft size={14} />
                    이전 질문
                  </button>
                )}
                <h1 ref={heading} tabIndex={-1}>
                  {step === 'q1' ? quiz.prompt : branch?.q2Prompt}
                </h1>
                <p className="quiz-instruction">
                  생각보다 감각을 따라, 하나를 선택해주세요.
                </p>
                <div className="quiz-options">
                  {(step === 'q1' ? quiz.options : branch?.q2Options || []).map(
                    (option, index) => {
                      const selected =
                        (step === 'q1' ? q1 : q2) === option.optionKey
                      return (
                        <button
                          key={option.optionKey}
                          className={selected ? 'selected' : ''}
                          disabled={switching}
                          aria-pressed={selected}
                          onClick={() => {
                            if (step === 'q1') {
                              setQ1(option.optionKey)
                              setSwitching(true)
                            } else {
                              setQ2(option.optionKey)
                              setStep('calculating')
                            }
                          }}
                        >
                          <span className="option-number">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{option.label}</span>
                          {selected ? (
                            <Check size={19} />
                          ) : (
                            <ArrowRight size={19} />
                          )}
                        </button>
                      )
                    },
                  )}
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>
        <p className="quiz-disclaimer">
          이 퀴즈는 컬러 취향을 탐색하는 가벼운 경험입니다.
        </p>
      </div>
    </Container>
  )
}
