import type { Metadata } from 'next'
import { JournalStudioView } from '@/components/journal/JournalStudioView'

export const metadata: Metadata = {
  title: 'HaVen Journal Studio | My Haven Story',
  description:
    'Digital junk journaling and travel highlight spreads with Paper + Noteful canvas tools, Pinterest search, freehand crop, custom titles, and buddy comments.',
}

export default function JournalStudioPage() {
  return <JournalStudioView />
}
