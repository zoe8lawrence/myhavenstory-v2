'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Award, Bell, Search, UserRound } from 'lucide-react'
import type { View } from '@/lib/haven'
import {
  FOUNDER_SPOT_LIMIT,
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  type CurrencyCode,
  type WriterEntitlementState,
} from '@/lib/pricing'
import { BrandLogo, MoreNavMenu, PRIMARY_NAV_ITEMS } from '@/components/SiteNav'

type HavenHeaderProps = {
  view: View
  setView: (view: View) => void
  search: string
  setSearch: (value: string) => void
  onPay: () => void
  onNotify: () => void
  onProfile: () => void
}

export function HavenHeader({
  view,
  setView,
  search,
  setSearch,
  onNotify,
  onProfile,
}: HavenHeaderProps) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [entitlement, setEntitlement] = useState<WriterEntitlementState>({
    isWriter: false,
    founderCount: 0,
    founderNumber: null,
    spotsLeft: FOUNDER_SPOT_LIMIT,
    isFounderAvailable: true,
  })

  useEffect(() => {
    const sync = () => {
      setCurrency(loadSavedCurrency())
      setEntitlement(getWriterEntitlement())
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  const activePrice = getActiveWriterPrice(currency, entitlement.founderCount)

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD5F7] bg-[#F3F0FF]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 lg:flex-nowrap">
        <BrandLogo href="/library" onClick={() => setView('library')} />

        {/* 4-item primary nav: Boards, Library, Store, Write */}
        <nav
          aria-label="Primary navigation"
          className="no-scrollbar order-3 flex w-full flex-nowrap items-center justify-between gap-1 overflow-x-auto border-t border-[#E6E0FF] pt-2 lg:order-2 lg:w-auto lg:justify-center lg:gap-2 lg:overflow-visible lg:border-t-0 lg:pt-0"
        >
          {PRIMARY_NAV_ITEMS.map(({ id, href, label, icon: Icon }) => {
            const isActive =
              (id === 'library' &&
                (view === 'library' ||
                  view === 'bookmarks' ||
                  view === 'reader' ||
                  view === 'stats' ||
                  view === 'settings')) ||
              (id === 'store' && view === 'store') ||
              (id === 'write' && view === 'write')

            const classes = `nav-tab shrink-0 justify-center whitespace-nowrap ${
              isActive ? 'nav-tab-active' : ''
            }`

            if (id === 'library' || id === 'write') {
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setView(id)}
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

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <label className="relative hidden w-[210px] xl:block" aria-label="Search books">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7E6DB0]"
              size={16}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search books"
              className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-white pl-9 pr-3 text-xs font-semibold text-[#4A3B7A] outline-none transition placeholder:text-[#8E80BA] focus:border-[#B8A9E6]"
            />
          </label>

          <MoreNavMenu activeView={view} onSelectView={setView} />

          <button
            type="button"
            onClick={onNotify}
            className="hidden h-10 w-10 place-items-center rounded-xl text-[#6B5B9A] transition hover:bg-[#E6E0FF] hover:text-[#4A3B7A] sm:grid"
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onProfile}
            title="Settings & Profile"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#C9BFEF] bg-[#E6E0FF] text-[#4A3B7A] transition hover:bg-[#B8A9E6] hover:text-white ${
              view === 'settings' ? 'ring-2 ring-[#4A3B7A] ring-offset-2' : ''
            }`}
            aria-label="Your profile"
          >
            <UserRound size={18} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* One-time Writer Studio Banner (Lavender Purple theme) */}
      <div className="mx-auto mt-3 flex max-w-[1600px] items-center justify-between gap-3 rounded-2xl border border-[#DDD5F7] bg-white px-4 py-2.5">
        {entitlement.isWriter ? (
          <>
            <p className="flex min-w-0 items-center gap-2 truncate text-xs font-bold text-[#4A3B7A] sm:text-sm">
              <Award size={15} className="shrink-0 text-[#B8A9E6]" />
              <span className="truncate">
                {entitlement.founderNumber
                  ? `Founding Writer #${entitlement.founderNumber} — Writer Studio Unlocked`
                  : 'Writer Studio Unlocked — Yours Forever'}
              </span>
            </p>
            <Link
              href="/pricing"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
            >
              Pricing
            </Link>
          </>
        ) : (
          <>
            <p className="min-w-0 truncate text-xs font-semibold text-[#5E4E8E] sm:text-sm">
              Writer Studio{' '}
              <span className="hidden font-medium sm:inline">
                —{' '}
                {activePrice.isFounder
                  ? `${activePrice.price} FOUNDER PRICE (${entitlement.spotsLeft} Founder spots left, then $89)`
                  : `${activePrice.price} One-Time — Pay once, keep forever`}
              </span>
            </p>
            <Link
              href="/founders"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A2D63]"
            >
              {activePrice.isFounder
                ? `Claim Founder — ${activePrice.price}`
                : `Unlock — ${activePrice.price}`}
            </Link>
          </>
        )}
      </div>
      <p className="mx-auto mt-1 max-w-[1600px] px-1 text-[11px] font-medium text-[#7E6DB0]">
        Pay once. Yours forever. No subscription. No monthly fees.
      </p>
    </header>
  )
}
