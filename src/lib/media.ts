import type { Media } from '@/payload-types'
import { withBasePath } from './base'

export type MediaSize = keyof NonNullable<Media['sizes']>

export type MediaLike = number | Media | null | undefined

export const isMedia = (value: unknown): value is Media =>
  typeof value === 'object' && value !== null && 'filename' in value && 'mimeType' in value

/** URL pública de una imagen. nginx sirve /media directamente; en desarrollo lo sirve la app. */
export const mediaUrl = (media: MediaLike, size?: MediaSize): string | null => {
  if (!isMedia(media)) return null
  const sized = size ? media.sizes?.[size] : undefined
  return withBasePath(`/media/${sized?.filename ?? media.filename}`)
}

export const mediaAlt = (media: MediaLike, fallback = ''): string => (isMedia(media) ? media.alt || fallback : fallback)

export const mediaSize = (media: MediaLike, size?: MediaSize): { width?: number; height?: number } | null => {
  if (!isMedia(media)) return null
  const sized = size ? media.sizes?.[size] : undefined
  return {
    width: sized?.width ?? media.width ?? undefined,
    height: sized?.height ?? media.height ?? undefined,
  }
}
