import sanitizeHTML from 'sanitize-html'
import type { PayloadRequest } from 'payload'
import { ValidationError } from 'payload'
import { createVisualConfig } from './config'
import type { VisualData } from './types'
import { embedURL } from '@/lib/video'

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
          if (name === 'media' || name === 'image') {
            props[name] = await media(v)
            if (
              type === 'Hero' &&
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
        return { type, props }
      }),
    )
  }
  const root: RecordValue = {}
  for (const name of Object.keys(config.root!.fields!)) {
    const v = value.root.props[name] ?? ''
    if (typeof v !== 'string' || v.length > 10_000)
      invalid('페이지 설정을 확인하세요.')
    root[name] = v
  }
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
  function visit(items: VisualData['content']) {
    for (const item of items) {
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
}
