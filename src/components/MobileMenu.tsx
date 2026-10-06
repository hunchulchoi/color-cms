'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import type { ResolvedLink } from '@/lib/navigation-model'
export function MobileMenu({ items }: { items: ResolvedLink[] }) {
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
      <summary
        aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
        aria-expanded={open}
      >
        메뉴 <span aria-hidden="true">{open ? '✕' : '＋'}</span>
      </summary>
      <nav aria-label="모바일 주 메뉴">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            target={item.newTab ? '_blank' : undefined}
            rel={item.newTab ? 'noopener noreferrer' : undefined}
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
