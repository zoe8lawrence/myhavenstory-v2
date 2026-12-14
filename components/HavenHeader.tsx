'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  LayoutGrid,
  Library,
  PenLine,
  Search,
  Store,
  Tag,
  UserRound,
} from 'lucide-react'
import type { View } from '@/lib/haven'
import {
  FOUNDER_SPOT_LIMIT,
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  type CurrencyCode,
  type WriterEntitlementState,
} from '@/lib/pricing'

type HavenHeaderProps = {
  view: View
  setView: (view: View) => void
  search: string
  setSearch: (value: string) => void
  onPay: () => void
  onNotify: () => void
  onProfile: () => void
}

const tabs: { id: View; label: string; icon: typeof Library }[] = [
  { id: 'library', label: 'My Books', icon: Library },
  { id: 'store', label: 'Store', icon: Store },
  { id: 'write', label: 'Write', icon: PenLine },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'reader', label: 'Reader', icon: BookOpen },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
]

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
    <>
      <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3">
          <button
            className="flex shrink-0 items-center gap-2 text-left"
            onClick={() => setView('library')}
            aria-label="Go to My Books"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
              <BookOpen size={24} strokeWidth={1.8} />
            </span>
            <span className="hidden leading-none sm:block">
              <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                HaVen
              </strong>
              <span className="text-[13px] font-bold tracking-[0.08em] text-[#7c5cd6]">
                LIBRARY
              </span>
            </span>
          </button>

          <label className="relative min-w-0 flex-1 sm:max-w-[300px] lg:mx-auto" aria-label="Search books">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8f7fa5]"
              size={18}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search books"
              className="h-11 w-full rounded-xl border border-[#ded2ed] bg-white pl-10 pr-3 text-sm font-semibold text-[#2a1a4a] outline-none transition placeholder:text-[#9b93a8] focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
            />
          </label>

          <nav className="hidden items-center gap-1 lg:flex">
            {tabs.map(({ id, label, icon: Icon }) => (
              <span key={id} className="contents">
                {id === 'store' ? (
                  <Link href="/store" className={`nav-tab ${view === 'store' ? 'nav-tab-active' : ''}`}>
                    <Icon size={17} strokeWidth={1.8} />
                    {label}
                  </Link>
                ) : (
                  <button
                    onClick={() => setView(id)}
                    className={`nav-tab ${view === id ? 'nav-tab-active' : ''}`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    {label}
                  </button>
                )}
                {id === 'write' && (
                  <Link href="/boards" className="nav-tab">
                    <LayoutGrid size={17} strokeWidth={1.8} />
                    Boards
                  </Link>
                )}
              </span>
            ))}
            <Link href="/pricing" className="nav-tab">
              <Tag size={17} strokeWidth={1.8} />
              Pricing
            </Link>
          </nav>

          <Link
            href="/boards"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#ede6f7] px-2.5 py-2 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#e1d4f4] lg:hidden"
            aria-label="Open HaVen Boards"
          >
            <LayoutGrid size={15} strokeWidth={1.8} />
            <span className="hidden sm:inline">Boards</span>
          </Link>

          <Link
            href="/pricing"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#dfd2ef] bg-white px-2.5 py-2 text-xs font-extrabold text-[#6848c2] transition hover:bg-[#f4ecfd] lg:hidden"
            aria-label="Open Pricing"
          >
            <Tag size={14} strokeWidth={1.8} />
            <span className="hidden sm:inline">Pricing</span>
          </Link>

          <button
            onClick={onNotify}
            className="hidden rounded-xl p-2 text-[#7c5cd6] transition hover:bg-[#ede6f7] sm:block"
            aria-label="Notifications"
          >
            <Bell size={20} strokeWidth={1.8} />
          </button>
          <button
            onClick={onProfile}
            title="Settings & Profile"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c9a7eb] text-lg font-extrabold text-[#2a1a4a] transition hover:scale-105 ${
              view === 'settings' ? 'ring-2 ring-[#7c5cd6] ring-offset-2' : ''
            }`}
            aria-label="Your profile"
          >
            <UserRound size={19} strokeWidth={1.8} />
          </button>
        </div>

        {/* One-time Writer Studio Banner (no monthly/yearly fees) */}
        <div className="mx-auto mt-3 flex max-w-[1600px] items-center justify-between gap-3 rounded-xl border border-[#dbc7f2] bg-[#f1e9fb] px-3 py-2 sm:px-4">
          {entitlement.isWriter ? (
            <>
              <p className="flex min-w-0 items-center gap-2 truncate text-xs font-extrabold text-[#4e2fa1] sm:text-sm">
                <Award size={15} className="shrink-0 text-[#7c5cd6]" />
                <span className="truncate">
                  {entitlement.founderNumber
                    ? `Founding Writer #${entitlement.founderNumber} — Writer Studio Unlocked`
                    : 'Writer Studio Unlocked — Yours Forever'}
                </span>
              </p>
              <Link
                href="/pricing"
                className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-[#5b3bb3] ring-1 ring-[#d7c4ef] transition hover:bg-[#faf6ff]"
              >
                Pricing
              </Link>
            </>
          ) : (
            <>
              <p className="min-w-0 truncate text-xs font-bold text-[#5a5566] sm:text-sm">
                Writer Studio{' '}
                <span className="hidden font-semibold sm:inline">
                  —{' '}
                  {activePrice.isFounder
                    ? `${activePrice.price} FOUNDER PRICE (${entitlement.spotsLeft} Founder spots left, then $89)`
                    : `${activePrice.price} One-Time — Pay once, keep forever`}
                </span>
              </p>
              <Link
                href="/pricing"
                className="shrink-0 rounded-lg bg-[#7c5cd6] px-3 py-2 text-xs font-extrabold text-white shadow-[0_5px_14px_rgba(124,92,214,0.2)] transition hover:-translate-y-0.5 hover:bg-[#6848c2]"
              >
                {activePrice.isFounder ? `Claim Founder — ${activePrice.price}` : `Unlock — ${activePrice.price}`}
              </Link>
            </>
          )}
        </div>
        <p className="mx-auto mt-1 max-w-[1600px] px-1 text-[11px] font-semibold text-[#8f7fa5]">
          Pay once. Yours forever. No subscription. No monthly fees.
        </p>
      </header>
    </>
  )
}
