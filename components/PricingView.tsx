'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BookOpen,
  Check,
  HardDrive,
  LayoutGrid,
  Library,
  PenLine,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react'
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
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      {/* Top Nav */}
      <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
          <Link href="/library" className="flex shrink-0 items-center gap-2 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
              <BookOpen size={24} strokeWidth={1.8} />
            </span>
            <span className="leading-none">
              <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                HaVen
              </strong>
              <span className="text-[13px] font-bold tracking-[0.08em] text-[#7c5cd6]">
                PRICING
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Primary navigation">
            <Link href="/library" className="nav-tab">
              <Library size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">My Books</span>
            </Link>
            <Link href="/store" className="nav-tab">
              <Store size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Store</span>
            </Link>
            <Link href="/write" className="nav-tab">
              <PenLine size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Write</span>
            </Link>
            <Link href="/boards" className="nav-tab">
              <LayoutGrid size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Boards</span>
            </Link>
            <Link href="/pricing" className="nav-tab nav-tab-active">
              <Tag size={17} strokeWidth={1.8} />
              <span>Pricing</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1260px] px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#dbc7f2] bg-[#f4ecfd] px-4 py-1.5 text-xs font-extrabold text-[#5b3bb3]">
            <Sparkles size={14} className="text-[#7c5cd6]" />
            <span>{entitlement.spotsLeft} Founder spots left</span>
            {entitlement.isWriter && (
              <span className="rounded-full bg-[#7c5cd6] px-2.5 py-0.5 text-[11px] text-white">
                {entitlement.founderNumber
                  ? `Founding Writer #${entitlement.founderNumber}`
                  : 'Writer Studio Active'}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-5xl">
            Simple, One-Time HaVen Pricing
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-bold text-[#5a5566] sm:text-base">
            {PRICING_TAGLINE}
          </p>

          {/* Currency Toggle */}
          <div
            className="mt-6 inline-flex items-center gap-1 rounded-2xl border border-[#dfd2ef] bg-white p-1.5 shadow-sm"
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
                  className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                    active
                      ? 'bg-[#7c5cd6] text-white shadow-[0_4px_12px_rgba(124,92,214,0.28)]'
                      : 'text-[#6d6275] hover:bg-[#f4ecfd] hover:text-[#5b3bb3]'
                  }`}
                >
                  {PRICING_BY_CURRENCY[code].toggleLabel}
                </button>
              )
            })}
          </div>
        </section>

        {/* Pricing Cards: Free $0 | Writer Studio $39 Founder | Writer Studio $89 after */}
        <section className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
          {/* Card 1: Free Reader */}
          <article className="flex flex-col rounded-3xl border border-[#e4dced] bg-white p-6 shadow-[0_10px_28px_rgba(42,26,74,0.06)]">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#f2ecfa] px-3 py-1 text-[11px] font-extrabold text-[#6848c2]">
                Free Reader
              </span>
              <span className="text-[11px] font-bold text-[#8f7fa5]">No payment needed</span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
                {prices.free}
              </span>
              <span className="text-xs font-bold text-[#8f7fa5]">forever</span>
            </div>

            <p className="mt-2 text-xs font-semibold text-[#6b5f7e]">
              Read HaVen books &amp; community releases, organize your Library, and preview up to 3 Boards.
            </p>

            <ul className="mt-6 flex-1 space-y-3 text-xs font-bold leading-5 text-[#4e435c]">
              {FREE_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#1f7a4d]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/library"
              className="mt-7 flex w-full items-center justify-center rounded-2xl border-2 border-[#7c5cd6] bg-white px-4 py-3 text-sm font-extrabold text-[#5b3bb3] transition hover:bg-[#f4ecfd]"
            >
              Start Free
            </Link>
          </article>

          {/* Card 2: Writer Studio — Founder ($39 / £29 / R699) */}
          <article
            className={`relative flex flex-col rounded-3xl p-6 ${
              founderActive
                ? 'border-2 border-[#5f42b5] bg-gradient-to-b from-[#7c5cd6] to-[#5837b0] text-white shadow-[0_22px_48px_rgba(124,92,214,0.34)]'
                : 'border border-[#e4dced] bg-[#f8f5fc] text-[#2a1a4a] opacity-80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                  founderActive ? 'bg-white text-[#5b3bb3]' : 'bg-[#e4dced] text-[#6d6275]'
                }`}
              >
                <Sparkles size={12} />
                FOUNDER PRICE — 100 spots only
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                  founderActive ? 'bg-white/20 text-white' : 'bg-white text-[#7b6e91]'
                }`}
              >
                First 100 only
              </span>
            </div>

            <h2
              className={`mt-4 text-xl font-extrabold ${
                founderActive ? 'text-white' : 'text-[#2a1a4a]'
              }`}
            >
              Writer Studio — Founder
            </h2>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span
                className={`text-4xl font-extrabold tracking-[-0.04em] ${
                  founderActive ? 'text-white' : 'text-[#2a1a4a]'
                }`}
              >
                {prices.founder}
              </span>
              <span
                className={`text-lg font-extrabold line-through ${
                  founderActive ? 'text-[#e3d3fb]' : 'text-[#9b8bad]'
                }`}
              >
                {prices.regular}
              </span>
              <span
                className={`text-xs font-bold ${
                  founderActive ? 'text-[#ede3fc]' : 'text-[#8f7fa5]'
                }`}
              >
                one-time
              </span>
            </div>

            <div
              className={`mt-3 inline-flex w-fit items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                founderActive ? 'bg-white/15 text-white' : 'bg-white text-[#6d6275]'
              }`}
            >
              <Award size={14} />
              <span>
                {entitlement.spotsLeft} Founder spots left · Includes &ldquo;Founding Writer #X&rdquo; badge
              </span>
            </div>

            <ul
              className={`mt-5 flex-1 space-y-2.5 text-xs font-bold leading-5 ${
                founderActive ? 'text-[#f6f0ff]' : 'text-[#5a5566]'
              }`}
            >
              {WRITER_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check
                    size={15}
                    className={`mt-0.5 shrink-0 ${founderActive ? 'text-[#d9f5e5]' : 'text-[#7c5cd6]'}`}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={!founderActive}
              onClick={() => setWaitlistPlan(`Writer Studio Founder — ${prices.founder} (${currency})`)}
              className={`mt-7 flex w-full items-center justify-center rounded-2xl px-4 py-3.5 text-sm font-extrabold transition ${
                founderActive
                  ? 'bg-white text-[#5b3bb3] shadow-[0_10px_24px_rgba(42,26,74,0.22)] hover:-translate-y-0.5 hover:bg-[#f6effe]'
                  : 'cursor-not-allowed bg-[#dfd2ef] text-[#7b6e91]'
              }`}
            >
              {founderActive ? `Claim Founder — ${prices.founder}` : 'Founder Spots Claimed (100/100)'}
            </button>

            <Link
              href="/founders"
              className={`mt-3 block text-center text-xs font-bold underline-offset-2 hover:underline ${
                founderActive ? 'text-[#ede3fc]' : 'text-[#6848c2]'
              }`}
            >
              Have a creator invite code? Redeem here →
            </Link>
          </article>

          {/* Card 3: Writer Studio ($89 / £69 / R1,599 after 100 buyers) */}
          <article
            className={`flex flex-col rounded-3xl p-6 shadow-[0_10px_28px_rgba(42,26,74,0.06)] ${
              !founderActive
                ? 'border-2 border-[#7c5cd6] bg-[#faf6ff]'
                : 'border border-[#e4dced] bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#ede6f7] px-3 py-1 text-[11px] font-extrabold text-[#5b3bb3]">
                Writer Studio
              </span>
              <span className="text-[11px] font-bold text-[#8f7fa5]">After 100 buyers</span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
                {prices.regular}
              </span>
              <span className="text-xs font-bold text-[#8f7fa5]">one-time · keep forever</span>
            </div>

            <p className="mt-2 text-xs font-semibold text-[#6b5f7e]">
              Pay once, keep forever. Full HaVen Write, Unlimited Boards V4, Tools, Full Books, and 85% Store payouts.
            </p>

            <ul className="mt-6 flex-1 space-y-2.5 text-xs font-bold leading-5 text-[#4e435c]">
              {WRITER_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#7c5cd6]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setWaitlistPlan(`Writer Studio — ${prices.regular} (${currency})`)}
              className="mt-7 flex w-full items-center justify-center rounded-2xl bg-[#7c5cd6] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.22)] transition hover:-translate-y-0.5 hover:bg-[#6848c2]"
            >
              Buy Writer Studio — {prices.regular}
            </button>
          </article>
        </section>

        {/* Storage Rule + 85% Writer Split */}
        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#6848c2]">
              <HardDrive size={18} />
              <p className="eyebrow !text-[#6848c2]">Storage Rule</p>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-[#2a1a4a]">
              2GB Included — Text is UNLIMITED
            </h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#5a5566]">
              Novels, poems, lists, and journals NEVER count toward your storage. Only images and audio count toward your 2GB.
            </p>
            <p className="mt-2 text-xs font-extrabold text-[#6848c2]">{STORAGE_COPY}</p>
            <div className="mt-4 rounded-2xl border border-[#dfd2ef] bg-[#f8f3fd] px-4 py-3 text-xs font-extrabold text-[#4e3b73]">
              {STORAGE_OVER_LIMIT_COPY} (Selected currency: <strong>{prices.extraStorage} one-time</strong>)
            </div>
          </div>

          <div className="rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#6848c2]">
              <Sparkles size={18} />
              <p className="eyebrow !text-[#6848c2]">Publish on HaVen Store</p>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-[#2a1a4a]">
              {WRITER_SPLIT_COPY}
            </h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#5a5566]">
              Publish your novels, poetry collections, and journals directly on the HaVen Store. Track sales, reads, and views right inside Stats.
            </p>
            <p className="mt-4 text-xs font-bold text-[#8f7fa5]">{PRICING_TAGLINE}</p>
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
