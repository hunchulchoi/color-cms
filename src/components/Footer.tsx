import Link from 'next/link'
import Image from 'next/image'
import type { SiteBrand } from '@/lib/site'
import { mediaSrc } from '@/lib/media'
import type { PublicFooter } from '@/lib/footer'
import type { ResolvedLink } from '@/lib/navigation-model'
export function Footer({
  site,
  footer,
}: {
  site: SiteBrand
  footer: PublicFooter
}) {
  const copyright = (footer.copyrightText ?? '')
    .replaceAll('{year}', String(new Date().getFullYear()))
    .replaceAll('{siteName}', site.siteName)
    .replaceAll('{subName}', site.subName || site.siteName)
  const renderLink = (item: ResolvedLink) => (
    <Link
      key={item.id}
      href={item.href}
      target={item.newTab ? '_blank' : undefined}
      rel={item.newTab ? 'noopener noreferrer' : undefined}
    >
      {item.label}
    </Link>
  )
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Link className="footer-logo" href="/">
            {site.logo && (
              <Image
                className="brand-logo"
                src={mediaSrc(site.logo)}
                alt={site.logoAlt || site.logo.alt || site.siteName}
                width={site.logo.width || 120}
                height={site.logo.height || 80}
                sizes="80px"
              />
            )}
            {site.siteName}
            {site.subName && <span>{site.subName}</span>}
          </Link>
          <p>{footer.description || site.tagline}</p>
        </div>
        <nav aria-label="보조 메뉴">
          {[...footer.links, ...footer.extraLinks].map(renderLink)}
          {footer.showAdminLink && <Link href="/admin">콘텐츠 관리</Link>}
          {footer.showDemoLogin && (
            <Link className="demo-login" href="/demo-login">
              데모 로그인
            </Link>
          )}
        </nav>
      </div>
      <div className="shell footer-bottom">
        <span>{copyright}</span>
        {footer.bottomLinks.map(renderLink)}
        <span>{footer.bottomText}</span>
      </div>
    </footer>
  )
}
