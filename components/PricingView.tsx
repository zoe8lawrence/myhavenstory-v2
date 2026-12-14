'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  Check,
  HardDrive,
  Sparkles,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'
import {
  CURRENCY_ORDER,
  PRICING_BY_CURRENCY,
  PRICING_TAGLINE,
  STORAGE_COPY,
  STORAGE_OVER_LIMIT_COPY,
  WRITER_SPLIT_COPY,
  getWriterEntitlement,
  loadSavedCurrency,
  saveCurrency,
  type CurrencyCode,
  type WriterEntitlementState,
} from '@/lib/pricing'
import { WaitlistModal } from '@/components/WaitlistModal'

const FREE_FEATURES = [
  'Read Books: I Scream — Novel Sample, Beyond Words — Sample + all community books in Store',
  'Bookmarks, Library & Reader (Translate + Focus Mode)',
  "Store: Buy other writers' books",
  'Stats: Reading Stats (progress, time read) + Store Stats if you sell (sales, reads, views)',
  'Max 3 Boards (view-only demo — no Export, no Draw Mode)',
]

const WRITER_FEATURES = [
  'Read ALL full HaVen books included: Beyond Words Full + I Scream Full',
  'WRITE: Novels, Poetry, Screenwriting, Lists, Journal — full writing studio, unlimited text',
  'BOARDS: Unlimited Boards, Draw Mode, Eraser, Stickies, Text, Images, Export PNG/PDF & Story Templates',
  'TOOLS: Dictionary, Transcribe (voice to text) & Text-to-Speech (read aloud)',
  'Card → Book Link (Open in Book)',
  'Publish on HaVen Store and keep 85% of every sale',
  '2GB included for images + audio (text is UNLIMITED)',
]

export function PricingView() {
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [entitlement, setEntitlement] = useState<WriterEntitlementState>({
    isWriter: false,
    founderCount: 0,
    founderNumber: null,
    spotsLeft: 100,
    isFounderAvailable: true,
  })
  const [waitlistPlan, setWaitlistPlan] = useState<string | null>(null)

  useEffect(() => {
    setCurrency(loadSavedCurrency())
    const sync = () => setEntitlement(getWriterEntitlement())
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  function handleCurrencyChange(next: CurrencyCode) {
    setCurrency(next)
    saveCurrency(next)
  }

  const prices = PRICING_BY_CURRENCY[currency]
  const founderActive = entitlement.isFounderAvailable

  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="none" maxWidthClass="max-w-[1400px]" />

      <main className="mx-auto max-w-[1260px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-4 py-1.5 text-xs font-bold text-[#6B5B9A]">
            <Sparkles size={14} className="text-[#B8A9E6]" />
            <span>{entitlement.spotsLeft} Founder spots left</span>
            {entitlement.isWriter && (
              <span className="rounded-full bg-[#4A3B7A] px-2.5 py-0.5 text-[11px] text-[#FFFFFF]">
                {entitlement.founderNumber
                  ? `Founding Writer #${entitlement.founderNumber}`
                  : 'Writer Studio Active'}
              </span>
            )}
          </div>

          <h1 className="font-serif-brand mt-4 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#4A3B7A]">
            Simple, One-Time Pricing
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-[#6B5B9A]">
            {PRICING_TAGLINE}
          </p>

          {/* Currency Toggle */}
          <div
            className="mt-6 inline-flex items-center gap-1 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-1.5 shadow-sm"
            role="group"
            aria-label="Select currency"
          >
            {CURRENCY_ORDER.map((code) => {
              const active = currency === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCurrencyChange(code)}
                  aria-pressed={active}
                  className={`h-10 rounded-xl px-4 text-xs font-bold transition ${
                    active
                      ? 'bg-[#4A3B7A] text-[#FFFFFF]'
                      : 'text-[#6B5B9A] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]'
                  }`}
                >
                  {PRICING_BY_CURRENCY[code].toggleLabel}
                </button>
              )
            })}
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
          {/* Card 1: Free Reader */}
          <article className="flex flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)]">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#E6E0FF] px-3 py-1 text-[11px] font-bold text-[#4A3B7A]">
                Free Reader
              </span>
              <span className="text-[11px] font-semibold text-[#7E6DB0]">No payment needed</span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-[-0.03em] text-[#4A3B7A]">
                {prices.free}
              </span>
              <span className="text-xs font-semibold text-[#7E6DB0]">forever</span>
            </div>

            <p className="mt-2 text-xs font-medium text-[#6B5B9A]">
              Read HaVen books &amp; community releases, organize your Library, and preview up to 3 Boards.
            </p>

            <ul className="mt-6 flex-1 space-y-3 text-xs font-semibold leading-5 text-[#6B5B9A]">
              {FREE_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/library"
              className="mt-7 flex h-10 w-full items-center justify-center rounded-xl border border-[#4A3B7A] bg-[#FFFFFF] px-4 text-sm font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
            >
              Start Free
            </Link>
          </article>

          {/* Card 2: Writer Studio — Founder */}
          <article
            className={`relative flex flex-col rounded-2xl p-6 ${
              founderActive
                ? 'border border-[#4A3B7A] bg-[#4A3B7A] text-[#FFFFFF] shadow-[0_18px_44px_rgba(74,59,122,0.2)]'
                : 'border border-[#DDD5F7] bg-[#F5EFE7] text-[#4A3B7A] opacity-85'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                  founderActive ? 'bg-[#E6E0FF] text-[#4A3B7A]' : 'bg-[#DDD5F7] text-[#6B5B9A]'
                }`}
              >
                <Sparkles size={12} className="text-[#B8A9E6]" />
                FOUNDER PRICE — 100 spots only
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  founderActive ? 'bg-white/15 text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#6B5B9A]'
                }`}
              >
                First 100 only
              </span>
            </div>

            <h2
              className={`font-serif-brand mt-4 text-[20px] font-bold ${
                founderActive ? 'text-[#FFFFFF]' : 'text-[#4A3B7A]'
              }`}
            >
              Writer Studio — Founder
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span
                className={`text-4xl font-extrabold tracking-[-0.03em] ${
                  founderActive ? 'text-[#FFFFFF]' : 'text-[#4A3B7A]'
                }`}
              >
                {prices.founder}
              </span>
              <span
                className={`text-lg font-bold line-through ${
                  founderActive ? 'text-[#CBB8AA]' : 'text-[#7E6DB0]'
                }`}
              >
                {prices.regular}
              </span>
              <span
                className={`text-xs font-semibold ${
                  founderActive ? 'text-[#DDD5F7]' : 'text-[#7E6DB0]'
                }`}
              >
                one-time
              </span>
            </div>

            <div
              className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                founderActive ? 'bg-white/10 text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#6B5B9A]'
              }`}
            >
              <Award size={14} className="text-[#B8A9E6]" />
              <span>
                {entitlement.spotsLeft} Founder spots left · Includes &ldquo;Founding Writer #X&rdquo; badge
              </span>
            </div>

            <ul
              className={`mt-5 flex-1 space-y-2.5 text-xs font-medium leading-5 ${
                founderActive ? 'text-[#F5EFE7]' : 'text-[#6B5B9A]'
              }`}
            >
              {WRITER_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={!founderActive}
              onClick={() => setWaitlistPlan(`Writer Studio Founder — ${prices.founder} (${currency})`)}
              className={`mt-7 flex h-10 w-full items-center justify-center rounded-xl px-4 text-sm font-bold transition ${
                founderActive
                  ? 'bg-[#FFFFFF] text-[#4A3B7A] hover:bg-[#E6E0FF]'
                  : 'cursor-not-allowed bg-[#DDD5F7] text-[#7E6DB0]'
              }`}
            >
              {founderActive ? `Claim Founder — ${prices.founder}` : 'Founder Spots Claimed (100/100)'}
            </button>

            <Link
              href="/founders"
              className={`mt-3 block text-center text-xs font-semibold underline-offset-2 hover:underline ${
                founderActive ? 'text-[#DDD5F7]' : 'text-[#6B5B9A]'
              }`}
            >
              Have a creator or viewer code? Redeem here →
            </Link>
          </article>

          {/* Card 3: Writer Studio */}
          <article className="flex flex-col rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)]">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#E6E0FF] px-3 py-1 text-[11px] font-bold text-[#4A3B7A]">
                Writer Studio
              </span>
              <span className="text-[11px] font-semibold text-[#7E6DB0]">After 100 buyers</span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-[-0.03em] text-[#4A3B7A]">
                {prices.regular}
              </span>
              <span className="text-xs font-semibold text-[#7E6DB0]">one-time · keep forever</span>
            </div>

            <p className="mt-2 text-xs font-medium text-[#6B5B9A]">
              Pay once, keep forever. Full HaVen Write, Unlimited Boards V4, Tools, Full Books, and 85% Store payouts.
            </p>

            <ul className="mt-6 flex-1 space-y-2.5 text-xs font-semibold leading-5 text-[#6B5B9A]">
              {WRITER_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#B8A9E6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setWaitlistPlan(`Writer Studio — ${prices.regular} (${currency})`)}
              className="mt-7 flex h-10 w-full items-center justify-center rounded-xl bg-[#4A3B7A] px-4 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
            >
              Buy Writer Studio — {prices.regular}
            </button>
          </article>
        </section>

        {/* Storage Rule + 85% Writer Split */}
        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#B8A9E6]">
              <HardDrive size={18} />
              <p className="eyebrow">Storage Rule</p>
            </div>
            <h2 className="font-serif-brand mt-2 text-[20px] font-bold text-[#4A3B7A]">
              2GB Included — Text is UNLIMITED
            </h2>
            <p className="mt-2 text-sm font-medium leading-6 text-[#6B5B9A]">
              Novels, poems, lists, and journals NEVER count toward your storage. Only images and audio count toward your 2GB.
            </p>
            <p className="mt-2 text-xs font-bold text-[#4A3B7A]">{STORAGE_COPY}</p>
            <div className="mt-4 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-4 py-3 text-xs font-semibold text-[#6B5B9A]">
              {STORAGE_OVER_LIMIT_COPY} (Selected currency: <strong className="text-[#4A3B7A]">{prices.extraStorage} one-time</strong>)
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#B8A9E6]">
              <Sparkles size={18} />
              <p className="eyebrow">Publish on HaVen Store</p>
            </div>
            <h2 className="font-serif-brand mt-2 text-[20px] font-bold text-[#4A3B7A]">
              {WRITER_SPLIT_COPY}
            </h2>
            <p className="mt-2 text-sm font-medium leading-6 text-[#6B5B9A]">
              Publish your novels, poetry collections, and journals directly on the HaVen Store. Track sales, reads, and views right inside Stats.
            </p>
            <p className="mt-4 text-xs font-semibold text-[#7E6DB0]">{PRICING_TAGLINE}</p>
          </div>
        </section>
      </main>

      <WaitlistModal
        open={waitlistPlan !== null}
        planLabel={waitlistPlan ?? ''}
        currency={currency}
        onClose={() => setWaitlistPlan(null)}
      />
    </div>
  )
}
