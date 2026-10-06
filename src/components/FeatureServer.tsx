import { resolveFeature } from '@/lib/visual/resolve-feature'
import type { FeatureType, FeatureSettings } from '@/lib/visual/features'
import { publicFeatureSettings } from '@/lib/visual/features'
import { FeatureElement } from './FeatureElement'
import type { ScreenRequest } from '@/lib/dictionary-ui'
export async function FeatureServer({
  kind,
  settings,
  request,
}: {
  kind: FeatureType
  settings: FeatureSettings
  request?: ScreenRequest
}) {
  const publicSettings = publicFeatureSettings(settings)
  const effective =
    request?.query !== undefined
      ? { ...publicSettings, query: request.query }
      : publicSettings
  return (
    <FeatureElement
      kind={kind}
      settings={effective}
      request={request}
      initial={await resolveFeature(
        kind,
        effective,
        request?.page,
        effective.query,
        request?.category,
      )}
    />
  )
}
