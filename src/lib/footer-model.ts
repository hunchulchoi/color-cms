export const DEFAULT_FOOTER = {
  description: '',
  copyrightText: '© {year} {subName}',
  bottomText: 'Made of moments, collected in color.',
  showAdminLink: true,
  showDemoLogin: false,
}
export const FOOTER_PAGE_LINKS = [
  { slug: 'about', label: '아카이브 소개' },
  { slug: 'faq', label: '자주 묻는 질문' },
  { slug: 'use-guide', label: '이용 안내' },
  { slug: 'sitemap', label: '아카이브 길잡이' },
] as const
export const FOOTER_BOTTOM_LINKS = [
  { slug: 'color-guide', label: '컬러 안내' },
] as const
export function demoLoginEnabled() {
  return (
    process.env.NODE_ENV === 'development' &&
    process.env.ENABLE_DEMO_LOGIN === 'true' &&
    Boolean(process.env.DEMO_ADMIN_EMAIL && process.env.DEMO_ADMIN_PASSWORD)
  )
}
