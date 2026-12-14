'use client'

import { useRouter } from 'next/navigation'
import { HaVenWriteView } from '@/components/write/HaVenWriteView'

export default function WritePage() {
  const router = useRouter()
  return <HaVenWriteView onBackToLibrary={() => router.push('/')} />
}
