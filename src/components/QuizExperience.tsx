'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import type { QuizModel } from '@/lib/quiz'
import { resultPath } from '@/lib/quiz'
import Image from 'next/image'
import type { Media } from '@/payload-types'
import { mediaSrc } from '@/lib/media'
import { quizUI, quizText, type QuizUI } from '@/lib/quiz-ui'
type Step = 'intro' | 'q1' | 'q2' | 'calculating'
export function QuizExperience({
  quiz,
  embedded = false,
  ui,
  introImage,
  calculatingImage,
}: {
  quiz: QuizModel
  embedded?: boolean
  ui?: Partial<QuizUI>
  introImage?: Media | null
  calculatingImage?: Media | null
}) {
  const copy = quizUI(ui)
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
          <span className="eyebrow">{copy.eyebrow}</span>
          {step !== 'intro' && (
            <button className="icon-text" onClick={restart}>
              <RotateCcw size={14} />
              {copy.restartLabel}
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
                {introImage ? (
                  <Image
                    className="quiz-intro-image"
                    src={mediaSrc(introImage)}
                    alt={introImage.alt}
                    width={introImage.width || 500}
                    height={introImage.height || 500}
                  />
                ) : (
                  <div className="quiz-orbit" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                    <span style={{ whiteSpace: 'pre-line' }}>
                      {copy.orbitText}
                    </span>
                  </div>
                )}
                <div className="quiz-intro-copy">
                  <span className="number-label">{copy.introEyebrow}</span>
                  {embedded ? (
                    <h2 style={{ whiteSpace: 'pre-line' }}>
                      {copy.introTitle}
                    </h2>
                  ) : (
                    <h1 style={{ whiteSpace: 'pre-line' }}>
                      {copy.introTitle}
                    </h1>
                  )}
                  <p style={{ whiteSpace: 'pre-line' }}>
                    {copy.introDescription}
                  </p>
                  <button className="button" onClick={() => setStep('q1')}>
                    {copy.startLabel} <ArrowRight size={17} />
                  </button>
                  <span className="quiz-note">{copy.introNote}</span>
                </div>
              </>
            ) : step === 'calculating' ? (
              <div className="quiz-calculating" role="status">
                {calculatingImage && (
                  <Image
                    className="quiz-calculating-image"
                    src={mediaSrc(calculatingImage)}
                    alt={calculatingImage.alt}
                    width={calculatingImage.width || 300}
                    height={calculatingImage.height || 200}
                  />
                )}
                <div className="color-loader" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <h2 ref={heading} tabIndex={-1}>
                  {copy.calculatingTitle}
                </h2>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {copy.calculatingDescription}
                </p>
              </div>
            ) : (
              <>
                <div className="quiz-progress">
                  <span>
                    {quizText(copy.progressLabel, {
                      step: step === 'q1' ? '01' : '02',
                    })}
                  </span>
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
                    {copy.previousLabel}
                  </button>
                )}
                <h1 ref={heading} tabIndex={-1}>
                  {step === 'q1' ? quiz.prompt : branch?.q2Prompt}
                </h1>
                <p className="quiz-instruction">{copy.instruction}</p>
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
        <p className="quiz-disclaimer">{copy.disclaimer}</p>
      </div>
    </Container>
  )
}
