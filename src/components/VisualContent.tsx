import { Render } from '@puckeditor/core/rsc'
import { createVisualConfig } from '@/lib/visual/config'
import type { VisualData } from '@/lib/visual/types'

const config = createVisualConfig()
config.root = {
  ...config.root,
  render: ({ children }) => <div className="visual-content">{children}</div>,
}

export function VisualContent({ data }: { data: VisualData }) {
  return <Render config={config} data={data} />
}
