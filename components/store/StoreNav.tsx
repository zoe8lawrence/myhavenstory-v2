'use client'

import Link from 'next/link'
import {
  BarChart3,
  BookOpen,
  LayoutGrid,
  Library,
  PenLine,
  Store,
  Tag,
} from 'lucide-react'
import {
  CURRENCY_ORDER,
  PRICING_BY_CURRENCY,
  type CurrencyCode,
} from '@/lib/pricing'

type StoreNavProps = {
  active: 'store' | 'publish' | 'dashboard' | 'book'
  currency: CurrencyCode
  onCurrencyChange: (next: CurrencyCode) => void
}

export function StoreNav({ active, currency, onCurrencyChange }: StoreNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/store" className="flex shrink-0 items-center gap-2 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
              <Store size={22} strokeWidth={1.9} />
            </span>
            <span className="leading-none">
              <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                HaVen
              </strong>
              <span className="text-[12px] font-bold tracking-[0.08em] text-[#7c5cd6]">
                STORE
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Store navigation">
            <Link href="/library" className="nav-tab">
              <Library size={16} />
              My Books
            </Link>
            <Link
              href="/store"
              className={`nav-tab ${active === 'store' || active === 'book' ? 'nav-tab-active' : ''}`}
            >
              <BookOpen size={16} />
              Store
            </Link>
            <Link
              href="/store/dashboard"
              className={`nav-tab ${active === 'dashboard' ? 'nav-tab-active' : ''}`}
            >
              <BarChart3 size={16} />
              Dashboard
            </Link>
            <Link href="/write" className="nav-tab">
              <PenLine size={16} />
              Write
            </Link>
            <Link href="/boards" className="nav-tab">
              <LayoutGrid size={16} />
              Boards
            </Link>
            <Link href="/pricing" className="nav-tab">
              <Tag size={16} />
              Pricing
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Currency Toggle synced with Pricing page */}
          <div
            className="inline-flex items-center gap-0.5 rounded-xl border border-[#dfd2ef] bg-white p-1"
            role="group"
            aria-label="Currency"
          >
            {CURRENCY_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                  currency === code
                    ? 'bg-[#7c5cd6] text-white'
                    : 'text-[#6d6275] hover:bg-[#f4ecfd] hover:text-[#5b3bb3]'
                }`}
              >
                {PRICING_BY_CURRENCY[code].symbol} {code}
              </button>
            ))}
          </div>

          <Link
            href="/store/publish"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              active === 'publish'
                ? 'bg-[#5b3bb3] text-white'
                : 'bg-[#7c5cd6] text-white shadow-[0_6px_18px_rgba(124,92,214,0.24)] hover:-translate-y-0.5 hover:bg-[#6848c2]'
            }`}
          >
            + Publish Your Book
          </Link>
        </div>
      </div>

      {/* Compact mobile nav links */}
      <div className="mx-auto mt-2.5 flex max-w-[1440px] items-center gap-1 overflow-x-auto lg:hidden">
        <Link href="/library" className="nav-tab whitespace-nowrap !px-2.5 !py-1.5 !text-xs">
          My Books
        </Link>
        <Link
          href="/store"
          className={`nav-tab whitespace-nowrap !px-2.5 !py-1.5 !text-xs ${
            active === 'store' ? 'nav-tab-active' : ''
          }`}
        >
          Store
        </Link>
        <Link
          href="/store/dashboard"
          className={`nav-tab whitespace-nowrap !px-2.5 !py-1.5 !text-xs ${
            active === 'dashboard' ? 'nav-tab-active' : ''
          }`}
        >
          Dashboard
        </Link>
        <Link href="/boards" className="nav-tab whitespace-nowrap !px-2.5 !py-1.5 !text-xs">
          Boards
        </Link>
        <Link href="/pricing" className="nav-tab whitespace-nowrap !px-2.5 !py-1.5 !text-xs">
          Pricing
        </Link>
      </div>
    </header>
  )
}
