'use client'

import { Bookmark, Edit3, FileText, Trash2 } from 'lucide-react'
import type { Bookmark as BookmarkType, Book } from '@/lib/haven'

type BookmarkCardProps = {
  bookmark: BookmarkType
  book: Book
  onOpen: (bookmark: BookmarkType) => void
  onDelete: (id: string) => void
  onEdit: (bookmark: BookmarkType) => void
}

export function BookmarkCard({ bookmark, book, onOpen, onDelete, onEdit }: BookmarkCardProps) {
  return (
    <article className="rounded-2xl border border-[#e4dced] bg-white p-4 shadow-[0_8px_24px_rgba(124,92,214,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(124,92,214,0.11)]">
      <div className="flex gap-3"><div className={`${book.cover} cover-art h-16 w-12 shrink-0 rounded-lg`} /><div className="min-w-0"><div className="flex items-start justify-between gap-2"><h3 className="line-clamp-2 text-sm font-extrabold text-[#2a1a4a]">{book.title}</h3><Bookmark size={15} className="shrink-0 text-[#a98ce3]" fill="currentColor" /></div><p className="mt-1 text-xs font-bold text-[#8f7fa5]">Page {bookmark.page} · {bookmark.type}</p></div></div>
      <p className="mt-4 line-clamp-3 text-sm font-semibold italic leading-6 text-[#5a5566]">“{bookmark.quote}”</p>
      <p className="mt-3 text-xs font-bold text-[#a39aaf]">{bookmark.date}</p>
      <div className="mt-4 grid grid-cols-3 gap-1.5"><button onClick={() => onOpen(bookmark)} className="flex items-center justify-center gap-1 rounded-lg bg-[#f0e7fb] px-1 py-2 text-[10px] font-extrabold text-[#6848c2] transition hover:bg-[#e5d7f8]"><FileText size={12} />Jump</button><button onClick={() => onEdit(bookmark)} className="flex items-center justify-center gap-1 rounded-lg border border-[#e4dced] px-1 py-2 text-[10px] font-extrabold text-[#5a5566] transition hover:bg-[#f7f3fb]"><Edit3 size={12} />Edit</button><button onClick={() => onDelete(bookmark.id)} className="flex items-center justify-center gap-1 rounded-lg border border-[#e4dced] px-1 py-2 text-[10px] font-extrabold text-[#9b6b79] transition hover:bg-[#fcf1f4]"><Trash2 size={12} />Delete</button></div>
    </article>
  )
}
