import type { Dictionary, Gallery, Media, Page } from '@/payload-types'
import type { NavigationLink } from '../navigation-model'

export const HOME_TYPES = [
  'HomeHero',
  'HomeStrip',
  'HomeCollection',
  'HomePromotion',
] as const
export type HomeType = (typeof HOME_TYPES)[number]
export const isHomeType = (value: unknown): value is HomeType =>
  HOME_TYPES.some((type) => type === value)
export type HomeBase = {
  visible: 'show' | 'hide'
  backgroundColor: string
  textColor: string
  spacing: 'default' | 'compact' | 'spacious'
}
export type HomeHeroSettings = HomeBase & {
  eyebrow: string
  headline: string
  subtitle: string
  punctuation: string
  visual: 'art' | 'image'
  image: Media | null
  imageFit: 'cover' | 'contain'
  primary: NavigationLink
  secondary: NavigationLink
  footnoteLabel: string
  footnoteText: string
  artBackgroundColor: string
  greenColor: string
  yellowColor: string
  peachColor: string
  greenLabel: string
  peachLabel: string
  artCaption: string
  artNote: string
}
export type HomeStripSettings = HomeBase & {
  label: string
  description: string
  symbol: string
}
export type HomeCollectionSettings = HomeBase & {
  kind: 'colors' | 'posts' | 'gallery'
  eyebrow: string
  title: string
  description: string
  link: NavigationLink
  mode: 'auto' | 'manual'
  selectedIDs: string
  category: string
  sort: 'newest' | 'oldest' | 'title'
  count: number
  showCounts: 'show' | 'hide'
  emptyText: string
}
export type HomePromotionSettings = HomeBase & {
  variant: 'quiz' | 'gallery' | 'banner'
  eyebrow: string
  title: string
  description: string
  indexLabel: string
  link: NavigationLink
  image: Media | null
}
export type HomeComponents = {
  HomeHero: HomeHeroSettings
  HomeStrip: HomeStripSettings
  HomeCollection: HomeCollectionSettings
  HomePromotion: HomePromotionSettings
}
export type HomeCollectionData = {
  colors: Dictionary[]
  posts: Page[]
  galleries: Gallery[]
  counts: { colors: number; posts: number; galleries: number }
  missingIDs: number[]
}
const base: HomeBase = {
  visible: 'show',
  backgroundColor: '#F7F6F2',
  textColor: '#292D28',
  spacing: 'default',
}
export const homeLink = (
  label: string,
  systemKey: NavigationLink['systemKey'],
): NavigationLink => ({
  label,
  targetType: 'system',
  systemKey,
  visible: true,
  newTab: false,
})
export const HOME_HERO: HomeHeroSettings = {
  ...base,
  eyebrow: 'AN ARCHIVE OF EVERYDAY COLORS',
  headline: '모든 색에는\n이야기가 있습니다',
  punctuation: '.',
  subtitle:
    '지나치는 풍경에서, 오래 기억한 순간에서.\n당신의 일상을 닮은 색을 발견해보세요.',
  visual: 'art',
  image: null,
  imageFit: 'cover',
  primary: homeLink('컬러 사전 둘러보기', 'dictionary'),
  secondary: homeLink('나의 색 만나기', 'my-color'),
  footnoteLabel: 'EXPLORE · FEEL · COLLECT',
  footnoteText: '우리의 일상은 수많은 색으로 쓰입니다.',
  artBackgroundColor: '#E9E9DF',
  greenColor: '#A8B3A0',
  yellowColor: '#E3CF9B',
  peachColor: '#D9A38F',
  greenLabel: 'SAGE GREEN',
  peachLabel: 'PEACH DUST',
  artCaption: 'FIELD NOTES / 001',
  artNote: 'Colors live everywhere.',
}
export const HOME_STRIP: HomeStripSettings = {
  ...base,
  backgroundColor: '#EDECE5',
  label: '오늘의 시선',
  description: '색은 눈으로 보는 풍경이자, 마음으로 기억하는 감각입니다.',
  symbol: '✳',
}
export const HOME_COLLECTION: HomeCollectionSettings = {
  ...base,
  kind: 'colors',
  eyebrow: 'THE COLOR DICTIONARY',
  title: '마음에 남는 색을 모았습니다.',
  description: '',
  link: homeLink('모든 색 보기', 'dictionary'),
  mode: 'auto',
  selectedIDs: '',
  category: '',
  sort: 'title',
  count: 6,
  showCounts: 'show',
  emptyText: '공개된 콘텐츠를 준비하고 있습니다.',
}
export const HOME_PROMOTION: HomePromotionSettings = {
  ...base,
  backgroundColor: '#E5E8DD',
  variant: 'quiz',
  eyebrow: 'A LITTLE JOURNEY TO YOURSELF',
  title: '오늘의 나를,\n색으로 기록한다면.',
  description:
    '두 가지 질문, 그리고 하나의 컬러.\n지금 당신의 마음이 머무는 색을 만나보세요.',
  indexLabel: '02 — YOUR COLOR',
  link: homeLink('나의 컬러 찾기', 'my-color'),
  image: null,
}
export function defaultHomeContent() {
  return [
    { type: 'HomeHero', props: { ...HOME_HERO, id: 'home-hero' } },
    { type: 'HomeStrip', props: { ...HOME_STRIP, id: 'home-strip' } },
    {
      type: 'HomeCollection',
      props: { ...HOME_COLLECTION, id: 'home-colors' },
    },
    { type: 'HomePromotion', props: { ...HOME_PROMOTION, id: 'home-quiz' } },
    {
      type: 'HomeCollection',
      props: {
        ...HOME_COLLECTION,
        id: 'home-stories',
        kind: 'posts',
        eyebrow: 'THE COLOR JOURNAL',
        title: '색을 읽는 새로운 시선.',
        link: homeLink('모든 이야기', 'stories'),
        sort: 'newest',
        count: 3,
        showCounts: 'hide',
      },
    },
    {
      type: 'HomePromotion',
      props: {
        ...HOME_PROMOTION,
        id: 'home-gallery',
        variant: 'gallery',
        backgroundColor: '#F7F6F2',
        eyebrow: 'COLLECT YOUR MOMENTS',
        title: '당신은 어떤 색을 기억하나요?',
        description: '흩어진 장면이 모여, 새로운 영감이 되는 공간.',
        indexLabel: '',
        link: homeLink('컬러 갤러리 둘러보기', 'gallery'),
      },
    },
  ]
}
