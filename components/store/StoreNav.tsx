'use client'

import Link from 'next/link'
import { BarChart3 } from 'lucide-react'
import {
  CURRENCY_ORDER,
  PRICING_BY_CURRENCY,
  type CurrencyCode,
} from '@/lib/pricing'
import { SiteNav } from '@/components/SiteNav'

type StoreNavProps = {
  active: 'store' | 'publish' | 'dashboard' | 'book'
  currency: CurrencyCode
  onCurrencyChange: (next: CurrencyCode) => void
}

export function StoreNav({ active, currency, onCurrencyChange }: StoreNavProps) {
  return (
    <div className="sticky top-0 z-30">
      <SiteNav
        active="store"
        maxWidthClass="max-w-[1440px]"
        rightSlot={
          <Link
            href="/store/publish"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-[#FFFFFF] shadow-sm transition hover:bg-[#3A2D63]"
          >
            + Publish Book
          </Link>
        }
      />
      {/* Subtle Store utility strip: Currency + Writer Dashboard */}
      <div className="border-b border-[#DDD5F7] bg-[#FFFFFF]/95 px-4 py-2 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/store"
              className={`inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-bold transition ${
                active === 'store' || active === 'book'
                  ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                  : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#6B5B9A] hover:text-[#4A3B7A]'
              }`}
            >
              Browse Store
            </Link>
            <Link
              href="/store/dashboard"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition ${
                active === 'dashboard'
                  ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                  : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#6B5B9A] hover:text-[#4A3B7A]'
              }`}
            >
              <BarChart3 size={13} />
              Dashboard
            </Link>
          </div>

          <div
            className="inline-flex items-center gap-0.5 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] p-1"
            role="group"
            aria-label="Currency"
          >
            {CURRENCY_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  currency === code
                    ? 'bg-[#4A3B7A] text-[#FFFFFF]'
                    : 'text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]'
                }`}
              >
                {PRICING_BY_CURRENCY[code].symbol} {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
