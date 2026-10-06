import type { Media } from '@/payload-types'
export type ScreenHeading = {
  headline: string
  subtitle: string
  eyebrow: string
  indexLabel: string
  image: Media | null
  backgroundColor: string
  textColor: string
}
export const SCREEN_HEADINGS: Record<
  'dictionary' | 'my-color' | 'gallery' | 'stories',
  ScreenHeading
> = {
  dictionary: {
    headline: '색을 찾는 새로운 방법.',
    subtitle:
      '이름으로, 감각으로, 마음에 떠오른 한 단어로.\n당신이 찾는 색의 이야기를 만나보세요.',
    eyebrow: 'THE COLOR DICTIONARY',
    indexLabel: '01 — DICTIONARY',
    image: null,
    backgroundColor: '#F7F6F2',
    textColor: '#292D28',
  },
  'my-color': {
    headline: '나의 컬러 찾기',
    subtitle: '두 번의 선택으로 지금의 당신을 닮은 색을 만나보세요.',
    eyebrow: 'FIND YOUR COLOR',
    indexLabel: '',
    image: null,
    backgroundColor: '#F7F6F2',
    textColor: '#292D28',
  },
  gallery: {
    headline: '장면 속에 머무는 색.',
    subtitle:
      '바라보고, 발견하고, 오래 기억하고 싶은 순간들.\n우리의 시선이 모여 하나의 컬러 아카이브가 됩니다.',
    eyebrow: 'COLORS, COLLECTED',
    indexLabel: '03 — GALLERY',
    image: null,
    backgroundColor: '#F7F6F2',
    textColor: '#292D28',
  },
  stories: {
    headline: '색을 읽는 시간.',
    subtitle:
      '익숙한 풍경도 다른 색으로 바라보면 새로운 이야기가 됩니다.\n일상과 문화, 그리고 취향의 작은 기록들.',
    eyebrow: 'THE COLOR JOURNAL',
    indexLabel: '04 — JOURNAL',
    image: null,
    backgroundColor: '#F7F6F2',
    textColor: '#292D28',
  },
}
export function screenHeading(value: Partial<ScreenHeading>): ScreenHeading {
  const result = { ...SCREEN_HEADINGS.dictionary, ...value }
  for (const [key, max] of [
    ['headline', 200],
    ['subtitle', 500],
    ['eyebrow', 100],
    ['indexLabel', 100],
  ] as const)
    if (typeof result[key] !== 'string' || result[key].length > max)
      throw new Error(`화면 제목/소개는 허용 길이(${max}자) 이하로 입력하세요.`)
  if (result.image && !result.image.mimeType?.startsWith('image/'))
    throw new Error('화면 배너에는 이미지 파일을 선택하세요.')
  return result
}
