'use client'

import Link from 'next/link'
import { BookOpen, LayoutGrid, Library, PenLine, Store, Tag } from 'lucide-react'

export function BoardsNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-left" aria-label="Go to HaVen Library">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
            <BookOpen size={24} strokeWidth={1.8} />
          </span>
          <span className="leading-none">
            <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">HaVen</strong>
            <span className="text-[13px] font-bold tracking-[0.08em] text-[#7c5cd6]">BOARDS</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary navigation">
          <Link href="/" className="nav-tab">
            <Library size={17} strokeWidth={1.8} />
            <span>My Books</span>
          </Link>
          <Link href="/store" className="nav-tab">
            <Store size={17} strokeWidth={1.8} />
            <span>Store</span>
          </Link>
          <Link href="/write" className="nav-tab">
            <PenLine size={17} strokeWidth={1.8} />
            <span>Write</span>
          </Link>
          <Link href="/boards" className="nav-tab nav-tab-active">
            <LayoutGrid size={17} strokeWidth={1.8} />
            <span>Boards</span>
          </Link>
          <Link href="/pricing" className="nav-tab">
            <Tag size={17} strokeWidth={1.8} />
            <span>Pricing</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
