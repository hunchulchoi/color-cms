import { resolveFeature } from '@/lib/visual/resolve-feature'
import type { FeatureType, FeatureSettings } from '@/lib/visual/features'
import { FeatureElement } from './FeatureElement'
export async function FeatureServer({
  kind,
  settings,
}: {
  kind: FeatureType
  settings: FeatureSettings
}) {
  return (
    <FeatureElement
      kind={kind}
      settings={settings}
      initial={await resolveFeature(kind, settings)}
    />
  )
}
