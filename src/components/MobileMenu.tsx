'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
export function MobileMenu({
  items,
}: {
  items: { href: string; label: string }[]
}) {
  const details = useRef<HTMLDetailsElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <details
      ref={details}
      className="mobile-menu"
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && details.current?.open) {
          event.preventDefault()
          details.current.open = false
          details.current.querySelector('summary')?.focus()
        }
      }}
    >
      <summary aria-label={open ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={open}>
        메뉴 <span aria-hidden="true">{open ? '✕' : '＋'}</span>
      </summary>
      <nav aria-label="모바일 주 메뉴">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              if (details.current) details.current.open = false
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </details>
  )
}
