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
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2C1E16] px-4 text-xs font-bold text-[#FFFDF9] shadow-sm transition hover:bg-[#1E140E]"
          >
            + Publish Book
          </Link>
        }
      />
      {/* Subtle Store utility strip: Currency + Writer Dashboard */}
      <div className="border-b border-[#E8DDD1] bg-[#FFFDF9]/95 px-4 py-2 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/store"
              className={`inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-bold transition ${
                active === 'store' || active === 'book'
                  ? 'border-[#C98992] bg-[#F6E9EB] text-[#2C1E16]'
                  : 'border-[#E8DDD1] bg-[#FAF6F0] text-[#6E5A4E] hover:text-[#2C1E16]'
              }`}
            >
              Browse Store
            </Link>
            <Link
              href="/store/dashboard"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition ${
                active === 'dashboard'
                  ? 'border-[#C98992] bg-[#F6E9EB] text-[#2C1E16]'
                  : 'border-[#E8DDD1] bg-[#FAF6F0] text-[#6E5A4E] hover:text-[#2C1E16]'
              }`}
            >
              <BarChart3 size={13} />
              Dashboard
            </Link>
          </div>

          <div
            className="inline-flex items-center gap-0.5 rounded-xl border border-[#E8DDD1] bg-[#FAF6F0] p-1"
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
                    ? 'bg-[#2C1E16] text-[#FFFDF9]'
                    : 'text-[#6E5A4E] hover:bg-[#EFE5DA] hover:text-[#2C1E16]'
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
