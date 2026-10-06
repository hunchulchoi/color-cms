import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
  GlobalAfterChangeHook,
} from 'payload'

function revalidateContent(req: PayloadRequest) {
  // Standalone seed/migration scripts have no Next.js request or route cache.
  if (!req.url || req.context.disableRevalidation) return
  try {
    // Media, colors and quiz results can be referenced by multiple pages.
    revalidatePath('/', 'layout')
    revalidatePath('/sitemap.xml')
  } catch (error) {
    // Cache failures must not turn a successful content save into an error.
    req.payload.logger.warn({
      err: error,
      msg: 'CMS content cache refresh failed',
    })
  }
}

export const revalidateContentAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req,
}) => {
  if (doc._status !== 'draft' || previousDoc?._status === 'published') {
    revalidateContent(req)
  }
  return doc
}

export const revalidateContentAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  req,
}) => {
  revalidateContent(req)
  return doc
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = ({
  doc,
  previousDoc,
  req,
}) => {
  if (doc._status !== 'draft' || previousDoc?._status === 'published')
    revalidateContent(req)
  return doc
}
