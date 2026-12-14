'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Award,
  Check,
  Gift,
  HardDrive,
  Lock,
  Sparkles,
  Unlock,
  UserRound,
} from 'lucide-react'
import {
  FOUNDER_SPOT_LIMIT,
  STORAGE_COPY,
  STORAGE_OVER_LIMIT_COPY,
  getWriterEntitlement,
  resetWriterDemo,
  unlockWriterDemo,
  type WriterEntitlementState,
} from '@/lib/pricing'
import { STORAGE_TIERS, type StorageTier, type StorageTierId } from '@/lib/storage'
import {
  formatStoreBookPrice,
  loadPublishedStoreBooks,
  type PublishedStoreBook,
} from '@/lib/storeCatalog'
import { loadStylusDefaultFocus, saveStylusDefaultFocus } from '@/lib/writeData'

type StorageSettingsViewProps = {
  selectedTierId: StorageTierId
  usedGb: number
  upgradeNotice: string
  onSelectTier: (tier: StorageTier) => void
  onBack: () => void
}

export function StorageSettingsView({
  selectedTierId,
  usedGb,
  upgradeNotice,
  onSelectTier,
  onBack,
}: StorageSettingsViewProps) {
  const [entitlement, setEntitlement] = useState<WriterEntitlementState>({
    isWriter: false,
    founderCount: 0,
    founderNumber: null,
    spotsLeft: FOUNDER_SPOT_LIMIT,
    isFounderAvailable: true,
  })
  const [demoNotice, setDemoNotice] = useState('')
  const [publishedBooks, setPublishedBooks] = useState<PublishedStoreBook[]>([])
  const [stylusDefaultFocus, setStylusDefaultFocus] = useState(false)

  useEffect(() => {
    const sync = () => {
      setEntitlement(getWriterEntitlement())
      setPublishedBooks(loadPublishedStoreBooks())
      setStylusDefaultFocus(loadStylusDefaultFocus())
    }
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)
    window.addEventListener('haven-store-change', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
      window.removeEventListener('haven-store-change', sync)
    }
  }, [])

  const activeTier = STORAGE_TIERS.find((tier) => tier.id === selectedTierId) ?? STORAGE_TIERS[0]
  const capacityGb = activeTier.capacityGb
  const percentUsed = Math.min(100, Math.max(2, Math.round((usedGb / capacityGb) * 100)))
  const isOverBaseLimit = usedGb > 2

  function handleDemoUnlock() {
    const next = unlockWriterDemo()
    setEntitlement(next)
    setDemoNotice(
      next.founderNumber
        ? `Demo unlocked! You are Founding Writer #${next.founderNumber} (${next.spotsLeft} Founder spots left).`
        : 'Demo unlocked! Writer Studio is now active.'
    )
  }

  function handleDemoLock() {
    const next = resetWriterDemo()
    setEntitlement(next)
    setDemoNotice('Switched back to Free Reader mode for lock testing.')
  }

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#7c5cd6] transition hover:text-[#5f42b5]"
      >
        <ArrowLeft size={16} />
        Back to My Books
      </button>

      {/* Profile Header + Founding Writer Badge */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#e4dced] bg-white p-5 shadow-[0_8px_24px_rgba(124,92,214,0.06)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#c9a7eb] text-[#2a1a4a]">
            <UserRound size={26} strokeWidth={1.8} />
          </span>
          <div>
            <p className="eyebrow">Settings &amp; Profile</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-3xl">
                Your HaVen Account
              </h1>
              {entitlement.isWriter && entitlement.founderNumber && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c5cd6] to-[#5b3bb3] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                  <Award size={14} />
                  Founding Writer #{entitlement.founderNumber}
                </span>
              )}
              {entitlement.isWriter && !entitlement.founderNumber && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ede6f7] px-3 py-1 text-xs font-extrabold text-[#5b3bb3]">
                  <Sparkles size={13} />
                  Writer Studio
                </span>
              )}
              {!entitlement.isWriter && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f2ecfa] px-3 py-1 text-xs font-extrabold text-[#6d6275]">
                  Free Reader
                </span>
              )}
            </div>
            <p className="mt-1 text-sm font-semibold text-[#8f7fa5]">
              {entitlement.isWriter
                ? 'Writer Studio unlocked — Pay once, yours forever. No subscription.'
                : 'Reading is always free. Upgrade once to unlock Write, Unlimited Boards & Tools.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/invites"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#C4B5FD] bg-white px-4 py-2.5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#EDE9FE]"
          >
            <Gift size={14} className="text-[#8B5CF6]" />
            Creator Invites
          </Link>
          <Link
            href="/pricing"
            className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#ede6f7] px-4 py-2.5 text-xs font-extrabold text-[#5b3bb3] transition hover:bg-[#7c5cd6] hover:text-white"
          >
            <Sparkles size={14} />
            View Pricing ({entitlement.spotsLeft} Founder spots left)
          </Link>
        </div>
      </div>

      {/* Demo Unlock Testing Box */}
      <section className="mb-6 rounded-2xl border border-[#dbc7f2] bg-[#f8f3fd] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow !text-[#6848c2]">Launch Testing Controls</p>
            <h2 className="mt-1 text-lg font-extrabold text-[#2a1a4a]">
              Writer Studio Status:{' '}
              <span className={entitlement.isWriter ? 'text-[#1f7a4d]' : 'text-[#6848c2]'}>
                {entitlement.isWriter ? 'Unlocked (Writer Studio)' : 'Locked (Free Reader)'}
              </span>
            </h2>
            <p className="mt-1 text-xs font-bold text-[#6b5f7e]">
              Founder counter: <strong>{entitlement.founderCount}</strong> claimed ·{' '}
              <strong>{entitlement.spotsLeft} Founder spots left</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDemoUnlock}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(124,92,214,0.25)] transition hover:bg-[#6848c2]"
            >
              <Unlock size={14} />
              TEST: Unlock Writer Studio (Demo)
            </button>
            {entitlement.isWriter && (
              <button
                type="button"
                onClick={handleDemoLock}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6c5eb] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#6d6275] transition hover:border-[#b32e41] hover:text-[#b32e41]"
              >
                <Lock size={13} />
                Test Free Reader Lock
              </button>
            )}
          </div>
        </div>

        {demoNotice && (
          <p className="mt-3 rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#5b3bb3] ring-1 ring-[#dfd2ef]">
            {demoNotice}
          </p>
        )}
      </section>

      {/* Stylus Notes Preferences */}
      <section className="mb-6 rounded-2xl border border-[#e4dced] bg-white p-5 shadow-[0_8px_24px_rgba(124,92,214,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Write &amp; Stylus Preferences</p>
            <h2 className="mt-1 text-base font-extrabold text-[#2a1a4a]">
              Open Stylus Notes in Focus Mode by default
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#6b5f7e]">
              Launch Stylus Notes straight into distraction-free paper &amp; pen Focus Mode (off by default).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={stylusDefaultFocus}
            aria-label="Open Stylus Notes in Focus Mode by default"
            onClick={() => {
              const next = !stylusDefaultFocus
              setStylusDefaultFocus(next)
              saveStylusDefaultFocus(next)
            }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              stylusDefaultFocus ? 'bg-[#8B5CF6]' : 'bg-[#d8cee5]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                stylusDefaultFocus ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Storage Rule Section (One-Time Only, No Subscriptions) */}
      <section className="rounded-2xl border border-[#e4dced] bg-white p-5 shadow-[0_8px_24px_rgba(124,92,214,0.06)] sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Storage Included (Images + Audio Only)</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-[-0.03em] text-[#2a1a4a] sm:text-2xl">
              {usedGb}GB / {capacityGb}GB used
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5a5566]">
              Text (novels, poems, lists, journals) ={' '}
              <span className="font-extrabold text-[#1f7a4d]">UNLIMITED</span> and does NOT count to storage. Only images + audio count to 2GB.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ede6f7] px-3 py-1.5 text-xs font-extrabold text-[#6848c2]">
            <HardDrive size={14} />
            {percentUsed}% used
          </span>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e9e0f4]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOverBaseLimit ? 'bg-[#d45464]' : 'bg-[#7c5cd6]'
            }`}
            style={{ width: `${percentUsed}%` }}
          />
        </div>

        <p className="mt-3 text-xs font-extrabold text-[#6848c2]">{STORAGE_COPY}</p>

        {isOverBaseLimit && (
          <div className="mt-4 rounded-xl border border-[#f4ccd2] bg-[#fff8f8] px-4 py-3 text-xs font-extrabold text-[#9e2b3b]">
            You are over 2GB — {STORAGE_OVER_LIMIT_COPY}
          </div>
        )}

        {upgradeNotice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#c9a7eb] bg-[#f4eefb] px-4 py-3 text-xs font-extrabold text-[#5f42b5] sm:text-sm">
            <Sparkles size={16} className="shrink-0 text-[#7c5cd6]" />
            <span>{upgradeNotice}</span>
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {STORAGE_TIERS.map((tier) => {
            const isSelected = tier.id === selectedTierId
            return (
              <article
                key={tier.id}
                className={`flex flex-col rounded-2xl border p-5 transition ${
                  isSelected
                    ? 'border-2 border-[#7c5cd6] bg-[#faf6ff]'
                    : 'border-[#e4dced] bg-white hover:border-[#c9a7eb]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#f2ecfa] px-2.5 py-1 text-[10px] font-extrabold text-[#6848c2]">
                    {tier.isFree ? 'Included with Writer Studio' : 'One-Time Add-On'}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#d9f5e5] px-2 py-0.5 text-[10px] font-extrabold text-[#1f7a4d]">
                      <Check size={11} />
                      Active
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-2xl font-extrabold text-[#2a1a4a]">{tier.label}</h3>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-lg font-extrabold text-[#6848c2]">{tier.priceLabel}</span>
                  <span className="text-xs font-bold text-[#8f7fa5]">{tier.billingNote}</span>
                </div>

                <p className="mt-2 flex-1 text-xs font-semibold leading-5 text-[#5a5566]">
                  {tier.tagline}
                </p>

                <div className="mt-4">
                  {tier.isFree ? (
                    <button
                      type="button"
                      disabled={isSelected}
                      onClick={() => onSelectTier(tier)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#c9a7eb] bg-[#ede6f7] px-3 py-2.5 text-xs font-extrabold text-[#5f42b5] disabled:cursor-default"
                    >
                      <Check size={14} />
                      {isSelected ? 'Included (2GB)' : 'Use Included 2GB'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTier(tier)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#7c5cd6] px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#6848c2]"
                    >
                      {STORAGE_OVER_LIMIT_COPY} (Coming Soon)
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Author's Published Store Books */}
      <section className="mt-6 rounded-2xl border border-[#e4dced] bg-white p-5 shadow-[0_8px_24px_rgba(124,92,214,0.06)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Author Profile · HaVen Store</p>
            <h2 className="mt-1 text-xl font-extrabold text-[#2a1a4a]">
              My Published Books ({publishedBooks.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/store/dashboard" className="button-secondary">
              Writer Dashboard
            </Link>
            <Link
              href="/store/publish"
              className="rounded-xl bg-[#7c5cd6] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#6848c2]"
            >
              + Publish Your Book
            </Link>
          </div>
        </div>

        {publishedBooks.length === 0 ? (
          <p className="mt-3 text-xs font-semibold text-[#8f7fa5]">
            Books you publish to HaVen Store will appear here and in /store automatically.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {publishedBooks.map((book) => (
              <Link
                key={book.id}
                href={`/store/book/${book.id}`}
                className="flex items-center gap-3 rounded-2xl border border-[#e4dced] bg-[#fcfaff] p-3 transition hover:border-[#c9a7eb] hover:bg-white"
              >
                <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border border-[#e4dced]">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="h-full w-full object-cover" />
                  ) : (
                    <div style={{ background: book.coverGradient }} className="h-full w-full" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#2a1a4a]">{book.title}</p>
                  <p className="text-[11px] font-bold text-[#7b6e91]">
                    {book.category} · {formatStoreBookPrice(book.priceUsd, 'USD')}
                  </p>
                  <p className="mt-0.5 text-[11px] font-extrabold text-[#5b3bb3]">
                    {book.reads} reads · {book.sales} sales
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
