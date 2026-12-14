import type { Metadata } from 'next'
import { JournalingGuideView } from '@/components/journaling/JournalingGuideView'

export const metadata: Metadata = {
  title: 'Digital Journaling on iPad | HaVen Library',
  description:
    'Quick Junk Journal and Travel Highlight Spread styles, Noteful vs Goodnotes comparison, and cross-platform tips for both iPad and Android.',
}

export default function JournalingPage() {
  return <JournalingGuideView />
}
