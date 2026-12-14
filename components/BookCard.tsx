'use client'

import { BookOpen, Download, FolderPlus, MoreHorizontal } from 'lucide-react'
import type { Book } from '@/lib/haven'
import { COPYRIGHT, isSampleBook } from '@/lib/stories'

type BookCardProps = {
  book: Book
  lowData: boolean
  onOpen: (book: Book) => void
  onAddShelf: (book: Book) => void
  onDownload: (book: Book) => void
  onDragStart: (book: Book) => void
}

export function BookCard({ book, lowData, onOpen, onAddShelf, onDownload, onDragStart }: BookCardProps) {
  return (
    <article draggable onDragStart={() => onDragStart(book)} className="group relative rounded-2xl border border-[#e4dced] bg-white p-3 shadow-[0_8px_24px_rgba(124,92,214,0.07)] transition hover:-translate-y-1 hover:border-[#c9a7eb] hover:shadow-[0_12px_30px_rgba(124,92,214,0.14)]">
      <div className={`${book.cover} cover-art flex h-36 items-end justify-between overflow-hidden rounded-xl p-3 text-white sm:h-40`}>
        {lowData ? (
          <div className="grid h-full w-full place-items-center rounded-lg border border-white/20 bg-black/10 text-3xl font-extrabold">Aa</div>
        ) : (
          <div className="flex h-full w-full flex-col justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-85">
              {book.subtitle ?? 'HaVen'}
            </span>
            <span className="max-w-[90%] text-sm font-extrabold leading-tight">{book.title}</span>
          </div>
        )}
      </div>
      <div className="pt-3">
        <div className="flex items-start justify-between gap-2"><div><h3 className="line-clamp-1 text-sm font-extrabold text-[#2a1a4a]">{book.title}</h3>{book.subtitle && <p className="text-[11px] font-extrabold text-[#6848c2]">{book.subtitle}</p>}<p className="mt-0.5 text-xs font-semibold text-[#8f7fa5]">by {book.author}</p></div><button className="rounded-lg p-1 text-[#9b93a8] opacity-0 transition hover:bg-[#f2ecfa] group-hover:opacity-100" aria-label={`More options for ${book.title}`}><MoreHorizontal size={16} /></button></div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-extrabold ${book.status === 'Reading' ? 'bg-[#e9ddfa] text-[#6848c2]' : book.status === 'Finished' ? 'bg-[#e1f1ea] text-[#317953]' : 'bg-[#f4efe3] text-[#9b723b]'}`}>{book.status}</span>
          {book.isFree && <span className="inline-flex rounded-full bg-[#d9f5e5] px-2 py-1 text-[10px] font-extrabold text-[#1f7a4d]">FREE</span>}
          {book.title.includes('Sample') && <span className="inline-flex rounded-full bg-[#ede6f7] px-2 py-1 text-[10px] font-extrabold text-[#5f42b5]">Sample</span>}
          {book.isShortStory && <span className="inline-flex rounded-full bg-[#f4efe3] px-2 py-1 text-[10px] font-extrabold text-[#9b723b]">Short Story</span>}
        </div>
        {book.description && <p className="mt-2 text-xs font-semibold leading-5 text-[#5a5566]">{book.description}</p>}
        {(book.copyright || isSampleBook(book)) && (
          <p className="mt-2 text-[10px] font-medium leading-4 text-[#6b7280]">
            {book.copyright || COPYRIGHT}
          </p>
        )}
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eee9f4]"><div className="h-full rounded-full bg-[#a98ce3]" style={{ width: `${book.progress}%` }} /></div>
        <p className="mt-2 text-xs font-bold text-[#5a5566]">
          {book.progress}% <span className="text-[#a39aaf]">•</span> {book.isShortStory ? `${book.pages} pages` : `${book.chapters} chapters`}
        </p>
        <div className="mt-3 grid grid-cols-[1fr_auto] gap-2"><button onClick={() => onOpen(book)} className="flex items-center justify-center gap-1.5 rounded-lg bg-[#7c5cd6] px-2 py-2 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"><BookOpen size={14} />Open Reader</button><button onClick={() => onAddShelf(book)} className="rounded-lg border border-[#dfd2ef] p-2 text-[#7c5cd6] transition hover:bg-[#f3edfb]" aria-label={`Add ${book.title} to a shelf`}><FolderPlus size={15} /></button></div>
        <button onClick={() => onDownload(book)} className="mt-2 flex w-full items-center justify-center gap-1 text-[11px] font-bold text-[#8f7fa5] transition hover:text-[#6848c2]"><Download size={12} />Download for Offline</button>
      </div>
    </article>
  )
}
