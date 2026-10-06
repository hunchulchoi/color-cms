import type { Metadata } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { contentMetadata, getSiteSettings } from '@/lib/site'
import { getNavigation } from '@/lib/navigation'
import { getFooterSettings } from '@/lib/footer'
export async function generateMetadata(): Promise<Metadata> {
  return {
    ...(await contentMetadata()),
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100',
    ),
  }
}
export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const [site, navigation, footer] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getFooterSettings(),
  ])
  const theme = {
    '--paper': site.theme.backgroundColor,
    '--ink': site.theme.textColor,
    '--green': site.theme.accentColor,
    '--background': site.theme.backgroundColor,
    '--foreground': site.theme.textColor,
  } as React.CSSProperties
  return (
    <html lang="ko">
      <body style={theme}>
        <a className="skip-link" href="#main-content">
          본문으로 건너뛰기
        </a>
        <Header site={site} navigation={navigation} />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <Footer site={site} footer={footer} />
      </body>
    </html>
  )
}
