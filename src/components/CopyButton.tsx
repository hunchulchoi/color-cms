'use client'
import { useState } from 'react'
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState('')
  return (
    <div className="copy-control">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            setMessage(`${label} 복사 완료`)
          } catch {
            setMessage('복사하지 못했습니다. 코드를 선택해서 복사해주세요.')
          }
        }}
      >
        <span>{label}</span>
        <strong>{value}</strong>
        <span aria-hidden="true">⧉</span>
      </button>
      <span role="status" className="copy-status">
        {message}
      </span>
    </div>
  )
}
