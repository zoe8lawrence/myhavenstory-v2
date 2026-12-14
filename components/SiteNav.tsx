'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  BarChart3,
  BookOpen,
  Bookmark,
  LayoutGrid,
  Library,
  MoreHorizontal,
  Palette,
  PenLine,
  Settings,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react'
import type { View } from '@/lib/haven'

export type SiteNavSection = 'boards' | 'library' | 'store' | 'write' | 'none'

export const PRIMARY_NAV_ITEMS: {
  id: Exclude<SiteNavSection, 'none'>
  href: string
  label: string
  icon: typeof LayoutGrid
}[] = [
  { id: 'boards', href: '/boards', label: 'Boards', icon: LayoutGrid },
  { id: 'library', href: '/library', label: 'Library', icon: Library },
  { id: 'store', href: '/store', label: 'Store', icon: Store },
  { id: 'write', href: '/write', label: 'Write', icon: PenLine },
]

export const MORE_MENU_ITEMS: {
  id: 'my-books' | 'my-journals' | 'journal-studio' | 'bookmarks' | 'reader' | 'stats' | 'pricing' | 'settings'
  href: string
  view?: View
  label: string
  icon: typeof BookOpen
}[] = [
  { id: 'my-books', href: '/library?view=library', view: 'library', label: 'My Books', icon: Library },
  { id: 'my-journals', href: '/journal', label: 'My Journals', icon: Sparkles },
  { id: 'journal-studio', href: '/journal/studio', label: 'Journal Studio', icon: Palette },
  { id: 'bookmarks', href: '/library?view=bookmarks', view: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'reader', href: '/library?view=reader', view: 'reader', label: 'Reader', icon: BookOpen },
  { id: 'stats', href: '/library?view=stats', view: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'pricing', href: '/pricing', label: 'Pricing', icon: Tag },
  { id: 'settings', href: '/library?view=settings', view: 'settings', label: 'Settings & Profile', icon: Settings },
]

export function BrandLogo({
  href = '/library',
  onClick,
}: {
  href?: string
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group inline-flex shrink-0 items-center gap-2.5 text-left"
      aria-label="My Haven Story home"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#C9BFEF] bg-[#E6E0FF] text-[#4A3B7A] transition group-hover:bg-[#B8A9E6] group-hover:text-white">
        <BookOpen size={18} strokeWidth={1.9} />
      </span>
      <span className="font-serif-brand whitespace-nowrap text-[19px] font-bold tracking-[-0.02em] text-[#4A3B7A]">
        My Haven Story
      </span>
    </Link>
  )
}

export function MoreNavMenu({
  activeView,
  onSelectView,
}: {
  activeView?: View
  onSelectView?: (view: View) => void
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="More pages and tools"
        className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
          open
            ? 'border-[#4A3B7A] bg-[#4A3B7A] text-white'
            : 'border-[#C9BFEF] bg-white text-[#4A3B7A] hover:bg-[#E6E0FF]'
        }`}
      >
        <MoreHorizontal size={16} />
        <span>More</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="More navigation"
          className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-[#DDD5F7] bg-white p-1.5 shadow-[0_16px_40px_rgba(74,59,122,0.18)]"
        >
          {MORE_MENU_ITEMS.map(({ id, href, view, label, icon: Icon }) => {
            const isCurrent = Boolean(view && activeView === view)
            const itemClass = `flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-bold transition ${
              isCurrent
                ? 'bg-[#E6E0FF] text-[#4A3B7A]'
                : 'text-[#4A3B7A] hover:bg-[#F3F0FF]'
            }`

            if (view && onSelectView) {
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectView(view)
                    setOpen(false)
                  }}
                  className={itemClass}
                >
                  <Icon size={15} className="shrink-0 text-[#7E6DB0]" />
                  <span>{label}</span>
                </button>
              )
            }

            return (
              <Link
                key={id}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={itemClass}
              >
                <Icon size={15} className="shrink-0 text-[#7E6DB0]" />
                <span>{label}</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

type SiteNavProps = {
  active?: SiteNavSection
  activeView?: View
  rightSlot?: ReactNode
  maxWidthClass?: string
  onNavClick?: (id: Exclude<SiteNavSection, 'none'>) => void
  onSelectView?: (view: View) => void
}

export function SiteNav({
  active = 'none',
  activeView,
  rightSlot,
  maxWidthClass = 'max-w-[1400px]',
  onNavClick,
  onSelectView,
}: SiteNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD5F7] bg-[#F3F0FF]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div
        className={`mx-auto flex ${maxWidthClass} flex-wrap items-center justify-between gap-x-4 gap-y-2.5 md:flex-nowrap`}
      >
        <BrandLogo />

        {/* 4-item navigation: Boards, Library, Store, Write — always visible, never cut off on mobile */}
        <nav
          aria-label="Primary navigation"
          className="no-scrollbar order-3 flex w-full flex-nowrap items-center justify-between gap-1 overflow-x-auto border-t border-[#E6E0FF] pt-2 md:order-2 md:w-auto md:justify-center md:gap-2 md:overflow-visible md:border-t-0 md:pt-0"
        >
          {PRIMARY_NAV_ITEMS.map(({ id, href, label, icon: Icon }) => {
            const isActive = active === id
            const classes = `nav-tab shrink-0 justify-center whitespace-nowrap ${
              isActive ? 'nav-tab-active' : ''
            }`
            if (onNavClick && (id === 'library' || id === 'write')) {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={classes}
                >
                  <Icon
                    size={15}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={isActive ? 'text-[#4A3B7A]' : 'text-[#7E6DB0]'}
                  />
                  <span>{label}</span>
                </button>
              )
            }
            return (
              <Link
                key={id}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={classes}
              >
                <Icon
                  size={15}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  className={isActive ? 'text-[#4A3B7A]' : 'text-[#7E6DB0]'}
                />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">
          {rightSlot}
          <MoreNavMenu activeView={activeView} onSelectView={onSelectView} />
        </div>
      </div>
    </header>
  )
}
