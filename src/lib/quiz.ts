import type { Dictionary } from '@/payload-types'
export type QuizModel = {
  slug: string
  title: string
  prompt: string
  options: {
    optionKey: string
    label: string
    q2Prompt: string
    q2Options: {
      optionKey: string
      label: string
      resultColor: Dictionary
      resultMessage: string
    }[]
  }[]
}
export function resultPath(slug: string, q1: string, q2: string): string {
  return `/my-color/result/${encodeURIComponent(slug)}/${encodeURIComponent(q1)}/${encodeURIComponent(q2)}`
}
