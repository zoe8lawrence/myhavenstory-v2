import type { Metadata } from 'next'
import { JournalListView } from '@/components/journal/JournalListView'

export const metadata: Metadata = {
  title: 'My Journals | My Haven Story',
  description:
    'Browse your visual journal spreads and classic entries, and open them inside HaVen Journal Studio.',
}

export default function JournalPage() {
  return <JournalListView />
}
