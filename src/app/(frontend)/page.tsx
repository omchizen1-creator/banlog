import { World } from '../../components/World'
import { getHomeEditorialBundle, getPublishedPosts } from '../../lib/cms'
import type { DockZoneCounts } from '../../components/BottomDock'

export const revalidate = 60

export default async function Home() {
  const [bundle, allPosts] = await Promise.all([getHomeEditorialBundle(), getPublishedPosts(40)])

  const zoneCounts: DockZoneCounts = {
    'owl-tower': 0,
    'explorers-camp': 0,
    observatory: 0,
    'artifact-vault': 0,
  }
  for (const post of allPosts) {
    zoneCounts[post.zone] = (zoneCounts[post.zone] ?? 0) + 1
  }

  return <World bundle={bundle} zoneCounts={zoneCounts} />
}
