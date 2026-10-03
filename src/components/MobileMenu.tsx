'use client'
import Link from 'next/link'
import { useRef } from 'react'
export function MobileMenu({
  items,
}: {
  items: { href: string; label: string }[]
}) {
  const details = useRef<HTMLDetailsElement>(null)
  return (
    <details ref={details} className="mobile-menu">
      <summary aria-label="메뉴 열기">
        메뉴 <span aria-hidden="true">＋</span>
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
