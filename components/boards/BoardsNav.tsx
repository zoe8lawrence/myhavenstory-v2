'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BookOpen, LayoutGrid, Library, Menu, PenLine, Store, Tag, X } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/', label: 'My Books', icon: Library, active: false },
  { href: '/store', label: 'Store', icon: Store, active: false },
  { href: '/write', label: 'Write', icon: PenLine, active: false },
  { href: '/boards', label: 'Boards', icon: LayoutGrid, active: true },
  { href: '/pricing', label: 'Pricing', icon: Tag, active: false },
] as const

export function BoardsNav() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-left"
          aria-label="Go to HaVen Library"
          onClick={() => setMenuOpen(false)}
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
            <BookOpen size={24} strokeWidth={1.8} />
          </span>
          <span className="leading-none">
            <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
              HaVen
            </strong>
            <span className="text-[13px] font-bold tracking-[0.08em] text-[#7c5cd6]">BOARDS</span>
          </span>
        </Link>

        {/* Desktop navigation — identical to laptop */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon, active }) => (
            <Link key={href} href={href} className={`nav-tab ${active ? 'nav-tab-active' : ''}`}>
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {/* Mobile hamburger menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="boards-mobile-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfd2ef] bg-white px-3 py-2 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#f1e9fb] md:hidden"
        >
          {menuOpen ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      {/* Mobile navigation drawer — same order, icons, colors as laptop */}
      {menuOpen && (
        <nav
          id="boards-mobile-menu"
          aria-label="Mobile navigation"
          className="mx-auto mt-3 grid max-w-[1400px] gap-1 border-t border-[#e7def3] pt-3 md:hidden"
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon, active }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className={`nav-tab w-full ${active ? 'nav-tab-active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
