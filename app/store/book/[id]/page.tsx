'use client'

import { BookDetailView } from '@/components/store/BookDetailView'

export default function StoreBookPage({ params }: { params: { id: string } }) {
  return <BookDetailView bookId={params.id} />
}
