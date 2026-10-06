import Link from 'next/link'
import Image from 'next/image'
import { MobileMenu } from './MobileMenu'
import type { ResolvedLink } from '@/lib/navigation-model'
import type { SiteBrand } from '@/lib/site'
import { mediaSrc } from '@/lib/media'
export function Header({
  site,
  navigation,
}: {
  site: SiteBrand
  navigation: { items: ResolvedLink[]; cta: ResolvedLink | null }
}) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="wordmark" href="/" aria-label={`${site.siteName} 홈`}>
          {site.logo ? (
            <Image
              className="brand-logo"
              src={mediaSrc(site.logo)}
              alt={site.logoAlt || site.logo.alt || site.siteName}
              width={site.logo.width || 120}
              height={site.logo.height || 80}
              sizes="80px"
            />
          ) : (
            <span className="logo-symbol" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          <span>
            {site.siteName}
            {site.subName && <small>{site.subName}</small>}
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="주 메뉴">
          {navigation.items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              target={item.newTab ? '_blank' : undefined}
              rel={item.newTab ? 'noopener noreferrer' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <MobileMenu items={navigation.items} />
        {navigation.cta && (
          <Link
            href={navigation.cta.href}
            className="header-cta"
            target={navigation.cta.newTab ? '_blank' : undefined}
            rel={navigation.cta.newTab ? 'noopener noreferrer' : undefined}
          >
            {navigation.cta.label} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </header>
  )
}
