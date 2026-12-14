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
import { BrandLogo, PRIMARY_NAV_ITEMS } from '@/components/SiteNav'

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
    <header className="sticky top-0 z-30 border-b border-[#E8DDD1] bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 lg:flex-nowrap">
        <BrandLogo
          href="/library"
          onClick={() => setView('library')}
        />

        {/* 4-item navigation: Boards, Library, Store, Write */}
        <nav
          aria-label="Primary navigation"
          className="order-3 grid w-full grid-cols-4 gap-1 border-t border-[#EFE5DA] pt-2 lg:order-2 lg:flex lg:w-auto lg:items-center lg:gap-2 lg:border-t-0 lg:pt-0"
        >
          {PRIMARY_NAV_ITEMS.map(({ id, href, label, icon: Icon }) => {
            const isActive =
              (id === 'library' && (view === 'library' || view === 'bookmarks' || view === 'reader' || view === 'stats' || view === 'settings')) ||
              (id === 'store' && view === 'store') ||
              (id === 'write' && view === 'write')

            const classes = `nav-tab justify-center whitespace-nowrap ${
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
                    className={isActive ? 'text-[#C98992]' : 'text-[#8C7769]'}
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
                  className={isActive ? 'text-[#C98992]' : 'text-[#8C7769]'}
                />
                <span>{label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <label className="relative hidden w-[220px] xl:block" aria-label="Search books">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7769]"
              size={16}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search books"
              className="h-10 w-full rounded-xl border border-[#D8C9B8] bg-[#FFFDF9] pl-9 pr-3 text-xs font-semibold text-[#2C1E16] outline-none transition placeholder:text-[#9A877B] focus:border-[#C98992]"
            />
          </label>

          <button
            type="button"
            onClick={onNotify}
            className="hidden h-10 w-10 place-items-center rounded-xl text-[#6E5A4E] transition hover:bg-[#F4ECE2] hover:text-[#2C1E16] sm:grid"
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onProfile}
            title="Settings & Profile"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#E8DDD1] bg-[#F6E9EB] text-[#2C1E16] transition hover:border-[#C98992] ${
              view === 'settings' ? 'ring-2 ring-[#C98992] ring-offset-2' : ''
            }`}
            aria-label="Your profile"
          >
            <UserRound size={18} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* One-time Writer Studio Banner (cream / dark brown / dusty pink) */}
      <div className="mx-auto mt-3 flex max-w-[1600px] items-center justify-between gap-3 rounded-2xl border border-[#E8DDD1] bg-[#FFFDF9] px-4 py-2.5">
        {entitlement.isWriter ? (
          <>
            <p className="flex min-w-0 items-center gap-2 truncate text-xs font-bold text-[#2C1E16] sm:text-sm">
              <Award size={15} className="shrink-0 text-[#C98992]" />
              <span className="truncate">
                {entitlement.founderNumber
                  ? `Founding Writer #${entitlement.founderNumber} — Writer Studio Unlocked`
                  : 'Writer Studio Unlocked — Yours Forever'}
              </span>
            </p>
            <Link
              href="/pricing"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-[#D8C9B8] bg-[#FAF6F0] px-4 text-xs font-bold text-[#2C1E16] transition hover:border-[#C98992]"
            >
              Pricing
            </Link>
          </>
        ) : (
          <>
            <p className="min-w-0 truncate text-xs font-semibold text-[#5A473C] sm:text-sm">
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
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#2C1E16] px-4 text-xs font-bold text-[#FFFDF9] shadow-sm transition hover:bg-[#1E140E]"
            >
              {activePrice.isFounder
                ? `Claim Founder — ${activePrice.price}`
                : `Unlock — ${activePrice.price}`}
            </Link>
          </>
        )}
      </div>
      <p className="mx-auto mt-1 max-w-[1600px] px-1 text-[11px] font-medium text-[#8C7769]">
        Pay once. Yours forever. No subscription. No monthly fees.
      </p>
    </header>
  )
}
