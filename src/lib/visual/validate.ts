import sanitizeHTML from 'sanitize-html'
import type { PayloadRequest } from 'payload'
import { ValidationError } from 'payload'
import { createVisualConfig } from './config'
import type { VisualData } from './types'
import { embedURL } from '@/lib/video'
import { validatePageIdentity } from '../page-model'
import { featureIDs, isFeatureType } from './features'
import { isHomeType, type HomeBase } from './home'
import { dictionaryUI } from '../dictionary-ui'
import { screenHeading } from '../screen-heading'
import { quizUI } from '../quiz-ui'
import { findCompleteQuiz } from '../quiz-completion'
import { listingUI } from '../listing-ui'
import { normalizeHomeLink } from './validate-home'

const config = createVisualConfig()
type RecordValue = Record<string, unknown>
const record = (value: unknown): value is RecordValue =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value))
function invalid(message: string): never {
  throw new ValidationError({ errors: [{ path: 'visualContent', message }] })
}

export function cleanHTML(value: string): string {
  return sanitizeHTML(value, {
    allowedTags: [...sanitizeHTML.defaults.allowedTags, 'img', 'u', 's'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height'],
      '*': ['style'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|center|right|justify)$/],
        'padding-inline-start': [/^\d+px$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer' },
      }),
    },
  })
}

export async function normalizeVisualData(
  value: unknown,
  req: PayloadRequest,
): Promise<VisualData> {
  if (
    !record(value) ||
    !record(value.root) ||
    !record(value.root.props) ||
    !Array.isArray(value.content)
  )
    invalid('페이지 편집 데이터 형식이 올바르지 않습니다.')
  if (JSON.stringify(value).length > 1_000_000)
    invalid('페이지 콘텐츠는 1MB 이하로 작성하세요.')
  const rootInput = value.root.props
  const ids = new Set<string>()
  let count = 0
  const mediaCache = new Map<number, Promise<unknown>>()
  async function media(value: unknown) {
    if (!value) return null
    const id = record(value) ? value.id : value
    if (typeof id !== 'number' || !Number.isInteger(id) || id < 1)
      invalid('올바른 미디어를 선택하세요.')
    if (!mediaCache.has(id))
      mediaCache.set(
        id,
        req.payload.findByID({
          collection: 'media',
          id,
          depth: 0,
          overrideAccess: false,
          req,
        }),
      )
    return mediaCache.get(id)!
  }
  async function items(values: unknown[], depth = 0): Promise<unknown[]> {
    if (depth > 6) invalid('레이아웃은 6단계 이하로 구성하세요.')
    return Promise.all(
      values.map(async (item) => {
        if (++count > 150)
          invalid('한 페이지에는 요소를 최대 150개까지 추가할 수 있습니다.')
        if (
          !record(item) ||
          typeof item.type !== 'string' ||
          !record(item.props) ||
          !Object.hasOwn(config.components, item.type)
        )
          invalid('지원하지 않는 페이지 요소입니다.')
        const type = item.type as keyof typeof config.components
        const definition = config.components[type]
        const input = item.props
        const id = input.id
        if (typeof id !== 'string' || !id || id.length > 120 || ids.has(id))
          invalid('페이지 요소의 식별자가 올바르지 않습니다.')
        ids.add(id)
        const props: RecordValue = { ...definition.defaultProps, id }
        for (const [name, field] of Object.entries(definition.fields || {})) {
          const v = input[name] ?? props[name]
          if (
            isHomeType(type) &&
            ['primary', 'secondary', 'link'].includes(name)
          ) {
            props[name] = normalizeHomeLink(v)
          } else if (type === 'ColorSearch' && name === 'dictionaryUI') {
            try {
              props[name] = dictionaryUI(v)
            } catch (cause) {
              invalid(
                cause instanceof Error
                  ? cause.message
                  : '사전 문구를 확인하세요.',
              )
            }
          } else if (
            (type === 'GalleryFeed' || type === 'PostFeed') &&
            name === 'listingUI'
          ) {
            try {
              props[name] = listingUI(v, type)
            } catch (cause) {
              invalid(
                cause instanceof Error
                  ? cause.message
                  : '목록 문구를 확인하세요.',
              )
            }
          } else if (type === 'Quiz' && name === 'quizUI') {
            try {
              props[name] = quizUI(v)
            } catch (cause) {
              invalid(
                cause instanceof Error
                  ? cause.message
                  : '퀴즈 문구를 확인하세요.',
              )
            }
          } else if (
            name === 'media' ||
            name === 'image' ||
            (type === 'Quiz' &&
              [
                'quizIntroImage',
                'quizCalculatingImage',
                'quizResultImage',
                'quizShareImage',
              ].includes(name))
          ) {
            props[name] = await media(v)
            if (
              (type === 'Quiz' ||
                type === 'Hero' ||
                type === 'ScreenHeading' ||
                isHomeType(type)) &&
              record(props[name]) &&
              !String(props[name].mimeType).startsWith('image/')
            )
              invalid('헤드라인의 대표 이미지에는 이미지 파일을 선택하세요.')
          } else if (name === 'images') {
            if (!Array.isArray(v) || v.length > 30)
              invalid('갤러리에는 미디어를 최대 30개까지 추가하세요.')
            props[name] = await Promise.all(
              v.map(async (item) => ({
                media: await media(record(item) ? item.media : null),
              })),
            )
          } else if (field.type === 'slot') {
            if (!Array.isArray(v))
              invalid('레이아웃 데이터가 올바르지 않습니다.')
            props[name] = await items(v, depth + 1)
          } else if (field.type === 'number') {
            if (
              typeof v !== 'number' ||
              !Number.isFinite(v) ||
              v < (field.min ?? 0) ||
              v > (field.max ?? 1000)
            )
              invalid(`${field.label || name} 값을 확인하세요.`)
            props[name] = v
          } else if (field.type === 'radio' || field.type === 'select') {
            if (
              !field.options.some(
                (option: { value: unknown }) => option.value === v,
              )
            )
              invalid(`${field.label || name} 값을 선택하세요.`)
            props[name] = v
          } else {
            if (
              typeof v !== 'string' ||
              v.length > (name === 'content' ? 100_000 : 10_000)
            )
              invalid(`${field.label || name} 내용을 확인하세요.`)
            if (/Color$/.test(name) && !/^#[0-9a-f]{6}$/i.test(v))
              invalid('컬러는 #RRGGBB 형식으로 입력하세요.')
            if (name === 'url' || (name === 'videoURL' && v)) {
              let url: URL
              try {
                url = new URL(v)
              } catch {
                invalid('올바른 HTTP 또는 HTTPS 링크를 입력하세요.')
              }
              if (
                !['http:', 'https:'].includes(url.protocol) ||
                url.username ||
                url.password
              )
                invalid('HTTP 또는 HTTPS 링크를 입력하세요.')
              if (
                name === 'videoURL' &&
                ![
                  'youtube.com',
                  'www.youtube.com',
                  'youtu.be',
                  'vimeo.com',
                  'www.vimeo.com',
                ].includes(url.hostname)
              )
                invalid('YouTube 또는 Vimeo 링크를 입력하세요.')
            }
            props[name] = name === 'content' ? cleanHTML(v) : v
          }
        }
        if (type === 'ScreenHeading') {
          if (
            depth > 0 ||
            rootInput.pageType !== 'system' ||
            rootInput.systemKey === 'home'
          )
            invalid(
              '기능 화면 제목은 홈을 제외한 기능 화면의 최상위에 배치하세요.',
            )
          try {
            screenHeading(props)
          } catch (cause) {
            invalid(
              cause instanceof Error
                ? cause.message
                : '화면 제목을 확인하세요.',
            )
          }
        }
        if (isHomeType(type)) {
          if (depth > 0)
            invalid(
              '홈 전용 섹션은 2단 레이아웃 안이 아닌 홈의 최상위에 배치하세요.',
            )
          if (rootInput.pageType !== 'system' || rootInput.systemKey !== 'home')
            invalid('홈 전용 섹션은 홈 기능 화면에서 사용하세요.')
          if (type === 'HomeCollection') {
            if (!Number.isSafeInteger(props.count))
              invalid('홈 추천 표시 개수는 정수로 입력하세요.')
            if (
              typeof props.selectedIDs !== 'string' ||
              !/^(?:[1-9]\d*(?:,[1-9]\d*)*)?$/.test(props.selectedIDs) ||
              (props.selectedIDs &&
                featureIDs(props.selectedIDs).length !==
                  props.selectedIDs.split(',').length)
            )
              invalid('홈 추천 콘텐츠를 다시 선택하세요.')
            if (
              props.category &&
              (typeof props.category !== 'string' ||
                !/^[1-9]\d*$/.test(props.category) ||
                !Number.isSafeInteger(Number(props.category)))
            )
              invalid('홈 추천 카테고리를 선택하세요.')
          }
        }
        if (isFeatureType(type)) {
          if (
            (type === 'GalleryFeed' || type === 'PostFeed') &&
            props.categoryOrder
          ) {
            if (
              typeof props.categoryOrder !== 'string' ||
              !/^[1-9]\d*(?:,[1-9]\d*)*$/.test(props.categoryOrder)
            )
              invalid('카테고리 표시 순서를 확인하세요.')
            const order = featureIDs(props.categoryOrder)
            if (order.length !== props.categoryOrder.split(',').length)
              invalid('카테고리 순서에 중복되거나 잘못된 항목이 있습니다.')
            const result = await req.payload.count({
              collection:
                type === 'GalleryFeed'
                  ? 'gallery-categories'
                  : 'post-categories',
              req,
              overrideAccess: false,
              where: { id: { in: order } },
            })
            if (result.totalDocs !== order.length)
              invalid('삭제된 카테고리를 표시 순서에서 제거하세요.')
          }
          if (!Number.isSafeInteger(props.pageSize))
            invalid('페이지당 표시 개수는 정수로 입력하세요.')
          if (typeof props.query !== 'string' || props.query.length > 80)
            invalid('기본 검색어는 80자 이하로 입력하세요.')
          if (
            typeof props.selectedIDs !== 'string' ||
            !/^(?:[1-9]\d*(?:,[1-9]\d*)*)?$/.test(props.selectedIDs)
          )
            invalid('선별할 콘텐츠를 선택하세요.')
          if (
            typeof props.quizSlug !== 'string' ||
            (props.quizSlug &&
              !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(props.quizSlug))
          )
            invalid('공개 퀴즈를 선택하세요.')
          const collection =
            type === 'ColorList'
              ? 'dictionary'
              : type === 'GalleryFeed'
                ? 'galleries'
                : type === 'PostFeed'
                  ? 'pages'
                  : null
          const selected = featureIDs(props.selectedIDs)
          if (
            props.selectedIDs &&
            selected.length !== new Set(props.selectedIDs.split(',')).size
          )
            invalid('선별 콘텐츠의 식별자를 확인하세요.')
          if (collection && selected.length) {
            const result = await req.payload.count({
              collection,
              overrideAccess: false,
              req,
              where: {
                and: [
                  { id: { in: selected } },
                  { _status: { equals: 'published' } },
                  ...(collection === 'pages'
                    ? [{ pageType: { equals: 'post' } }]
                    : []),
                ],
              },
            })
            if (result.totalDocs !== selected.length)
              invalid(
                '선별 콘텐츠 중 삭제되거나 미발행된 항목이 있습니다. 목록을 새로고침해 다시 선택하세요.',
              )
          }
          if (type === 'Quiz' && props.quizSlug) {
            const result = await findCompleteQuiz(
              req.payload,
              String(props.quizSlug),
              req,
            )
            if (!result)
              invalid('모든 분기와 결과가 발행된 완성 퀴즈를 선택하세요.')
          }
        }
        return { type, props }
      }),
    )
  }
  const root: RecordValue = {}
  for (const name of Object.keys(config.root!.fields!)) {
    if (name === 'featuredImage' || name === 'ogImage') {
      const image = await media(value.root.props[name])
      if (
        image &&
        record(image) &&
        !String(image.mimeType).startsWith('image/')
      )
        invalid('대표 이미지와 공유 이미지에는 이미지 파일을 선택하세요.')
      root[name] = image
      continue
    }
    const v = value.root.props[name] ?? (name === 'pageType' ? 'page' : '')
    if (typeof v !== 'string' || v.length > 10_000)
      invalid('페이지 설정을 확인하세요.')
    root[name] = v
  }
  const identity = validatePageIdentity({
    pageType: root.pageType,
    systemKey: root.systemKey || null,
    slug: root.slug,
  })
  if (identity !== true) invalid(identity)
  if (
    root.postCategory &&
    (!/^[1-9]\d*$/.test(String(root.postCategory)) ||
      !Number.isSafeInteger(Number(root.postCategory)))
  )
    invalid('포스트 카테고리를 선택하세요.')
  if (
    ![
      'layout-hero-grid',
      'layout-split-article',
      'layout-visual-showcase',
      'layout-timeline',
    ].includes(String(root.layoutType))
  )
    invalid('디자인 템플릿을 선택하세요.')
  return {
    root: { props: root },
    content: await items(value.content),
  } as VisualData
}

export function visualSearchText(value: unknown): string[] {
  if (!record(value)) return []
  const texts: string[] = []
  function visit(items: unknown[]) {
    for (const item of items) {
      if (!record(item) || !record(item.props)) continue
      for (const [name, value] of Object.entries(item.props)) {
        if (
          [
            'headline',
            'subtitle',
            'content',
            'caption',
            'title',
            'description',
          ].includes(name) &&
          typeof value === 'string'
        )
          texts.push(
            sanitizeHTML(value, { allowedTags: [], allowedAttributes: {} }),
          )
        if (['left', 'right'].includes(name) && Array.isArray(value))
          visit(value)
      }
    }
  }
  if (Array.isArray(value.content)) visit(value.content)
  return texts
}

export function validatePublishedContent(data: VisualData): void {
  const featureCounts = new Map<string, number>()
  let homeHeroCount = 0
  function visit(items: VisualData['content']) {
    for (const item of items) {
      if (isHomeType(item.type) && (item.props as HomeBase).visible === 'hide')
        continue
      if (item.type === 'ScreenHeading' && !item.props.headline.trim())
        invalid('기능 화면 제목을 입력한 뒤 발행하세요.')
      if (item.type === 'HomeHero') homeHeroCount++
      if (item.type === 'Quiz' && !item.props.quizSlug.trim())
        invalid('운영할 완성 퀴즈를 선택한 뒤 발행하세요.')
      if (
        item.type === 'HomeHero' &&
        (!item.props.headline.trim() ||
          (item.props.visual === 'image' && !item.props.image))
      )
        invalid(
          '홈 히어로 제목과 이미지형 배너의 이미지를 선택한 뒤 발행하세요.',
        )
      if (
        item.type === 'HomePromotion' &&
        (!item.props.title.trim() ||
          (item.props.variant === 'banner' && !item.props.image))
      )
        invalid('홈 소개 제목과 이미지 배너의 이미지를 선택한 뒤 발행하세요.')
      if (item.type === 'HomeCollection' && !item.props.title.trim())
        invalid('홈 추천 목록 제목을 입력한 뒤 발행하세요.')
      if (isFeatureType(item.type))
        featureCounts.set(item.type, (featureCounts.get(item.type) || 0) + 1)
      if (item.type === 'Hero' && !item.props.headline.trim())
        invalid('헤드라인을 입력한 뒤 발행하세요.')
      if (item.type === 'Image' && !item.props.media)
        invalid('이미지·영상 요소에 미디어를 선택한 뒤 발행하세요.')
      if (item.type === 'Link' && !item.props.title.trim())
        invalid('링크 카드의 제목을 입력한 뒤 발행하세요.')
      if (
        item.type === 'Gallery' &&
        (item.props.images.some((item) => !item.media) ||
          (!item.props.images.length && !embedURL(item.props.videoURL)))
      )
        invalid('갤러리의 미디어나 영상 링크를 입력한 뒤 발행하세요.')
      if (item.type === 'Columns') {
        visit(item.props.left as VisualData['content'])
        visit(item.props.right as VisualData['content'])
      }
    }
  }
  visit(data.content)
  if (homeHeroCount > 1)
    invalid(
      '홈 히어로는 표시 상태로 하나만 배치하세요. 다른 히어로는 숨기거나 삭제하세요.',
    )
  if (data.root.props?.pageType === 'system') {
    const required = {
      dictionary: 'ColorSearch',
      'my-color': 'Quiz',
      gallery: 'GalleryFeed',
      stories: 'PostFeed',
      home: null,
    } as const
    const key = data.root.props.systemKey
    const type = key ? required[key] : null
    if (type && featureCounts.get(type) !== 1)
      invalid(
        '이 기능 화면에는 필수 기능 요소가 정확히 하나 있어야 합니다. 요소를 추가하거나 중복을 제거하세요.',
      )
  }
}
