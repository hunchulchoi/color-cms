import type { Media } from '@/payload-types'
export function mediaObject(
  value: number | Media | null | undefined,
): Media | null {
  return typeof value === 'object' && value?.url ? value : null
}
export function mediaSrc(media: Media): string {
  return new URL(media.url!, 'http://localhost').pathname
}
