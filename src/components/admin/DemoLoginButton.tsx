import Link from 'next/link'
import { demoLoginEnabled } from '@/lib/footer-model'

export function DemoLoginButton() {
  if (!demoLoginEnabled()) return null

  return (
    <Link
      href="/demo-login"
      style={{
        display: 'block',
        marginBlock: '1.5rem',
        padding: '0.8rem 1rem',
        border: '1px solid var(--theme-elevation-300)',
        borderRadius: '0.5rem',
        textAlign: 'center',
        fontWeight: 600,
      }}
    >
      데모 계정으로 바로 로그인
    </Link>
  )
}
