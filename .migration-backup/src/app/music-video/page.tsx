import StudioPage from '@/components/studio/StudioPage'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata({
  title: 'Music Video Studio',
  description: 'Explore the Musica Republica Music Video Studio for artist visuals and animated music previews. Learn about the available creative tools.',
  path: '/music-video',
})

export const dynamic = 'force-dynamic'
export default function MusicVideoPage() { return <StudioPage /> }
