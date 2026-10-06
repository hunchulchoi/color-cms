import type { Payload } from 'payload'
import type { Media } from '@/payload-types'
import type { NavigationLink } from '../navigation-model'
import type { HomeComponents, HomeType } from './home'
import type { VisualData } from './types'
import { isHomeType } from './home'

async function currentLink(
  payload: Payload,
  link: NavigationLink,
): Promise<NavigationLink> {
  if (link.targetType !== 'page' || !link.page) return link
  const id = typeof link.page === 'object' ? link.page.id : link.page
  const result = await payload.find({
    collection: 'pages',
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 1,
    where: {
      and: [
        { id: { equals: id } },
        { _status: { equals: 'published' } },
        { pageType: { not_equals: 'system' } },
      ],
    },
  })
  return { ...link, page: result.docs[0] || id }
}
export async function hydrateHomeSettings<T extends HomeType>(
  payload: Payload,
  type: T,
  settings: HomeComponents[T],
): Promise<HomeComponents[T]> {
  const value = { ...settings } as Record<string, unknown>
  for (const key of ['primary', 'secondary', 'link']) {
    const link = value[key] as NavigationLink | undefined
    if (link) value[key] = await currentLink(payload, link)
  }
  const image = value.image as Media | null | undefined
  if (image?.id) {
    const result = await payload.find({
      collection: 'media',
      overrideAccess: false,
      depth: 0,
      limit: 1,
      where: {
        and: [
          { id: { equals: image.id } },
          { mimeType: { contains: 'image/' } },
        ],
      },
    })
    value.image = result.docs[0] || null
  }
  return value as HomeComponents[T]
}
export async function hydrateHomeData(
  payload: Payload,
  data: VisualData,
): Promise<VisualData> {
  async function items(
    content: VisualData['content'],
  ): Promise<VisualData['content']> {
    return Promise.all(
      content.map(async (item) => {
        if (isHomeType(item.type))
          return {
            ...item,
            props: {
              ...(await hydrateHomeSettings(
                payload,
                item.type,
                item.props as HomeComponents[HomeType],
              )),
              id: item.props.id,
            },
          } as typeof item
        if (item.type === 'Columns')
          return {
            ...item,
            props: {
              ...item.props,
              left: await items(item.props.left as VisualData['content']),
              right: await items(item.props.right as VisualData['content']),
            },
          }
        return item
      }),
    )
  }
  return { ...data, content: await items(data.content) }
}
