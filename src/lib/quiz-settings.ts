import { findSystemPage } from '@/lib/content'
import type { VisualData } from './visual/types'
import { quizUI } from './quiz-ui'
import { mediaObject } from './media'
import { findFeatureSettings } from './visual/features'
export async function findQuizSettings() {
  const page = await findSystemPage('my-color')
  const data = page?.visualContent as VisualData | undefined
  const settings = findFeatureSettings(data, 'Quiz')
  return {
    ui: quizUI(settings?.quizUI),
    introImage: mediaObject(settings?.quizIntroImage),
    calculatingImage: mediaObject(settings?.quizCalculatingImage),
    resultImage: mediaObject(settings?.quizResultImage),
    shareImage: mediaObject(settings?.quizShareImage),
  }
}
