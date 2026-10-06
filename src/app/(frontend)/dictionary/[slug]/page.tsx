import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { findColor, mediaObject, mediaSrc } from '@/lib/content'
import { CopyButton } from '@/components/CopyButton'
import { Outlinks } from '@/components/Outlinks'
import { contentMetadata } from '@/lib/site'
import { findDictionaryUI } from '@/lib/dictionary-settings'
export const revalidate = 60
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const color = await findColor((await params).slug)
  return contentMetadata({
    title: color?.term || '색을 찾을 수 없습니다',
    description: color?.summary,
    image: color?.featuredImage,
    path: color ? `/dictionary/${color.slug}` : undefined,
  })
}
export default async function ColorPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const color = await findColor((await params).slug)
  if (!color) notFound()
  const ui = await findDictionaryUI()
  const image = mediaObject(color.featuredImage)
  return (
    <main>
      <div className="shell breadcrumb">
        <Link href="/dictionary">{ui.breadcrumbLabel}</Link>
        <span>/</span>
        <span>{color.term}</span>
      </div>
      <section className="shell color-detail">
        <div
          className="detail-swatch"
          style={{ backgroundColor: color.colorCode.hex }}
        >
          <span>{ui.detailSwatchLabel}</span>
          <span>{color.colorCode.hex}</span>
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{ui.detailEyebrow}</span>
          <h1>{color.term}</h1>
          <p className="detail-summary">{color.summary}</p>
          <div className="aliases">
            {color.aliases?.map((item) => (
              <span key={item.id || item.alias}>{item.alias}</span>
            ))}
          </div>
          <div className="color-codes">
            <CopyButton label="HEX" value={color.colorCode.hex} />
            {color.colorCode.rgb && (
              <CopyButton label="RGB" value={color.colorCode.rgb} />
            )}{' '}
            {color.colorCode.cmyk && (
              <CopyButton label="CMYK" value={color.colorCode.cmyk} />
            )}
          </div>
        </div>
      </section>
      <div className="shell detail-body">
        {color.description && (
          <div className="prose">
            <RichText data={color.description} />
          </div>
        )}
        {image && (
          <Image
            src={mediaSrc(image)}
            alt={image.alt}
            width={image.width || 800}
            height={image.height || 600}
            className="detail-image"
          />
        )}
        <Outlinks links={color.relatedLinks} />
        <div className="detail-return">
          <Link className="text-link" href="/dictionary">
            {ui.returnLabel}
          </Link>
          <Link className="text-link" href="/my-color">
            {ui.quizLabel}
          </Link>
        </div>
      </div>
    </main>
  )
}
