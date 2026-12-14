'use client'

import { BoardDetailView } from '@/components/boards/BoardDetailView'

export default function BoardDetailPage({ params }: { params: { id: string } }) {
  return <BoardDetailView boardId={params.id} />
}
