import type { DefaultServerCellComponentProps } from 'payload'

export function ColorCell({ cellData }: DefaultServerCellComponentProps) {
  const hex = typeof cellData === 'string' ? cellData : ''
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return <span>{hex || '—'}</span>

  return (
    <span className="admin-color-cell">
      <span
        className="admin-color-cell__swatch"
        style={{ backgroundColor: hex }}
        aria-hidden="true"
      />
      <code>{hex.toUpperCase()}</code>
    </span>
  )
}
