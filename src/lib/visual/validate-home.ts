import { ValidationError, type PayloadRequest } from 'payload'
import type { VisualData } from './types'
import type { NavigationLink } from '../navigation-model'
import { urlValidator } from '@/fields/shared'
import { isHomeType, type HomeComponents, type HomeType } from './home'
import { isSystemPageKey } from '../page-model'
import { featureIDs } from './features'
import { validateNavigationLinks } from '@/fields/navigation-link'

function invalid(message: string): never {
  throw new ValidationError({ errors: [{ path: 'visualContent', message }] })
}
export function normalizeHomeLink(value: unknown): NavigationLink {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    invalid('홈 버튼 연결 설정을 확인하세요.')
  const link = value as NavigationLink
  if (
    typeof link.label !== 'string' ||
    link.label.length > 120 ||
    typeof link.visible !== 'boolean' ||
    typeof link.newTab !== 'boolean'
  )
    invalid('홈 버튼 문구·노출·새 창 설정을 확인하세요.')
  if (!['system', 'page', 'external'].includes(link.targetType || ''))
    invalid('홈 버튼 연결 유형을 선택하세요.')
  const input = typeof link.page === 'object' ? link.page?.id : link.page
  const page =
    typeof input === 'string' && /^[1-9]\d*$/.test(input)
      ? Number(input)
      : input
  if (
    link.targetType === 'page' &&
    page != null &&
    (!Number.isSafeInteger(page) || Number(page) < 1)
  )
    invalid('홈 버튼의 공개 페이지를 선택하세요.')
  if (
    link.targetType === 'system' &&
    link.systemKey &&
    !isSystemPageKey(link.systemKey)
  )
    invalid('홈 버튼의 기능 화면을 선택하세요.')
  if (
    link.targetType === 'external' &&
    link.url &&
    (typeof link.url !== 'string' ||
      link.url.length > 2048 ||
      urlValidator(link.url) !== true)
  )
    invalid('홈 버튼에 올바른 HTTP/HTTPS 주소를 입력하세요.')
  return {
    label: link.label.trim(),
    visible: link.visible,
    newTab: link.newTab,
    targetType: link.targetType,
    systemKey: link.targetType === 'system' ? link.systemKey || null : null,
    page: link.targetType === 'page' ? page || null : null,
    url: link.targetType === 'external' ? link.url?.trim() || '' : '',
  }
}
export async function validateHomeReferences(
  data: VisualData,
  req: PayloadRequest,
  publishing: boolean,
): Promise<void> {
  async function visit(items: VisualData['content']): Promise<void> {
    for (const item of items) {
      if (item.type === 'Columns') {
        await visit(item.props.left as VisualData['content'])
        await visit(item.props.right as VisualData['content'])
        continue
      }
      if (!isHomeType(item.type) || !publishing) continue
      const s = item.props as HomeComponents[HomeType]
      if (s.visible === 'hide') continue
      const links =
        'primary' in s
          ? [
              {
                item: s.primary,
                path: `visualContent.${item.props.id}.primary`,
              },
              {
                item: s.secondary,
                path: `visualContent.${item.props.id}.secondary`,
              },
            ]
          : 'link' in s
            ? [{ item: s.link, path: `visualContent.${item.props.id}.link` }]
            : []
      await validateNavigationLinks(links, req, true)
      if (item.type !== 'HomeCollection') continue
      const settings = item.props
      if (settings.mode === 'manual') {
        const ids = featureIDs(settings.selectedIDs)
        const result = await req.payload.count({
          collection:
            settings.kind === 'colors'
              ? 'dictionary'
              : settings.kind === 'posts'
                ? 'pages'
                : 'galleries',
          overrideAccess: false,
          req,
          where: {
            and: [
              { id: { in: ids.length ? ids : [-1] } },
              { _status: { equals: 'published' } },
              ...(settings.kind === 'posts'
                ? [{ pageType: { equals: 'post' } }]
                : []),
            ],
          },
        })
        if (result.totalDocs !== ids.length)
          invalid(
            `${settings.title || '홈 추천 목록'}: 삭제되거나 미발행된 수동 선정 항목을 제거하거나 발행하세요.`,
          )
      } else if (settings.category && settings.kind !== 'colors') {
        const result = await req.payload.count({
          collection:
            settings.kind === 'posts'
              ? 'post-categories'
              : 'gallery-categories',
          overrideAccess: false,
          req,
          where: { id: { equals: Number(settings.category) } },
        })
        if (!result.totalDocs)
          invalid(
            `${settings.title || '홈 추천 목록'}: 삭제된 카테고리를 다시 선택하세요.`,
          )
      }
    }
  }
  await visit(data.content)
}
