'use client'

import { TextField, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import type { CSSProperties } from 'react'

// Keep Payload's text field so validation, labels and form state behave normally.
export function ColorField(props: TextFieldClientProps) {
  const { value, setValue, disabled } = useField<string>({
    potentiallyStalePath: props.path,
  })
  const valid = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
  const label =
    typeof props.field.label === 'string' ? props.field.label : '색상'

  return (
    <div
      className="admin-color-field"
      style={
        { '--field-width': props.field.admin?.width || '100%' } as CSSProperties
      }
    >
      <input
        className="admin-color-field__picker"
        type="color"
        aria-label={`${label} 색상 선택`}
        value={valid ? value : '#000000'}
        disabled={Boolean(
          disabled || props.readOnly || props.field.admin?.readOnly,
        )}
        onChange={(event) => setValue(event.target.value.toUpperCase())}
      />
      <TextField {...props} />
    </div>
  )
}
