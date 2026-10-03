import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100',
  ),
  title: '색의 기록 | COLOR ARCHIVE',
  description: '컬러와 문화의 이야기를 담는 공간',
  openGraph: {
    title: '색의 기록 | COLOR ARCHIVE',
    description: '컬러와 문화의 이야기를 담는 공간',
    siteName: '색의 기록',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a className="skip-link" href="#main-content">
          본문으로 건너뛰기
        </a>
        <Header />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <Footer />
      </body>
    </html>
  )
}
