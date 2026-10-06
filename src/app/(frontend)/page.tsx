import { findSystemPage } from '@/lib/content'
import { SystemScreen } from '@/components/SystemScreen'
import { contentMetadata } from '@/lib/site'
import { VisualContent } from '@/components/VisualContent'
import { defaultHomeData } from '@/lib/visual/home-data'
export const revalidate = 60
export async function generateMetadata() {
  const screen = await findSystemPage('home')
  return contentMetadata({
    title: screen?.seo?.metaTitle || undefined,
    description: screen?.seo?.metaDescription,
    image: screen?.seo?.ogImage || screen?.featuredImage,
    path: '/',
  })
}
export default async function Home() {
  const screen = await findSystemPage('home')
  if (screen?.visualContent) return <SystemScreen page={screen} />
  return (
    <main className="home-system-screen">
      <VisualContent data={defaultHomeData()} />
    </main>
  )
}
