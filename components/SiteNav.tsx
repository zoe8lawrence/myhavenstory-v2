'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { BookOpen, LayoutGrid, Library, PenLine, Store } from 'lucide-react'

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
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#E8DDD1] bg-[#F6E9EB] text-[#2C1E16] transition group-hover:border-[#C98992]">
        <BookOpen size={18} strokeWidth={1.9} />
      </span>
      <span className="font-serif-brand whitespace-nowrap text-[19px] font-bold tracking-[-0.02em] text-[#2C1E16]">
        My Haven Story
      </span>
    </Link>
  )
}

type SiteNavProps = {
  active?: SiteNavSection
  rightSlot?: ReactNode
  maxWidthClass?: string
  onNavClick?: (id: Exclude<SiteNavSection, 'none'>) => void
}

export function SiteNav({
  active = 'none',
  rightSlot,
  maxWidthClass = 'max-w-[1400px]',
  onNavClick,
}: SiteNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8DDD1] bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className={`mx-auto flex ${maxWidthClass} flex-wrap items-center justify-between gap-x-4 gap-y-2.5 md:flex-nowrap`}>
        <BrandLogo />

        {/* 4-item navigation: Boards, Library, Store, Write — always visible, never cut off on mobile */}
        <nav
          aria-label="Primary navigation"
          className="order-3 grid w-full grid-cols-4 gap-1 border-t border-[#EFE5DA] pt-2 md:order-2 md:flex md:w-auto md:items-center md:gap-2 md:border-t-0 md:pt-0"
        >
          {PRIMARY_NAV_ITEMS.map(({ id, href, label, icon: Icon }) => {
            const isActive = active === id
            const classes = `nav-tab justify-center whitespace-nowrap ${
              isActive ? 'nav-tab-active' : ''
            }`
            if (onNavClick) {
              return (
                <Link
                  key={id}
                  href={href}
                  onClick={(event) => {
                    if (id === 'library' || id === 'write') {
                      event.preventDefault()
                      onNavClick(id)
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={classes}
                >
                  <Icon
                    size={15}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={isActive ? 'text-[#C98992]' : 'text-[#8C7769]'}
                  />
                  <span>{label}</span>
                </Link>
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
                  className={isActive ? 'text-[#C98992]' : 'text-[#8C7769]'}
                />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        {rightSlot ? (
          <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">{rightSlot}</div>
        ) : null}
      </div>
    </header>
  )
}
