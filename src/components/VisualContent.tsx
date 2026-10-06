import { Render } from '@puckeditor/core/rsc'
import { createVisualConfig } from '@/lib/visual/config'
import type { VisualData } from '@/lib/visual/types'
import { FEATURE_TYPES } from '@/lib/visual/features'
import { FeatureServer } from './FeatureServer'
import {
  HOME_TYPES,
  type HomeComponents,
  type HomeType,
} from '@/lib/visual/home'
import { HomeServer } from './HomeServer'
import type { ScreenRequest } from '@/lib/dictionary-ui'

export function VisualContent({
  data,
  request,
}: {
  data: VisualData
  request?: ScreenRequest
}) {
  const config = createVisualConfig()
  for (const kind of FEATURE_TYPES) {
    config.components[kind].render = (settings) => (
      <FeatureServer kind={kind} settings={settings} request={request} />
    )
  }
  for (const type of HOME_TYPES) {
    config.components[type].render = (settings: HomeComponents[HomeType]) => (
      <HomeServer type={type} settings={settings} />
    )
  }
  config.root = {
    ...config.root,
    render: ({ children, pageType, systemKey }) => (
      <div
        className={
          pageType === 'system' && systemKey === 'home'
            ? 'home-visual-content'
            : 'visual-content'
        }
      >
        {children}
      </div>
    ),
  }

  return <Render config={config} data={data} />
}
