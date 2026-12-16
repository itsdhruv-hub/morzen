import { MorzenHome } from './morzen-home'
import { cms } from '@/lib/cms'

export const dynamic = 'force-static'

export default async function HomePage() {
  const entries = await cms.getEntries('products')
  const products = entries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => ({ slug: entry.slug, ...entry.data }))

  return <MorzenHome products={products} />
}
