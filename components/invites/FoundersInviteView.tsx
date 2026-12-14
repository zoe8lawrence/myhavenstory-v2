'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  Gift,
  LayoutGrid,
  Library,
  Mail,
  PenLine,
  Percent,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react'
import {
  calculateDiscountedPriceUsd,
  formatUsd,
  FOUNDERS_CURRENCY,
  FOUNDERS_PRICE_USD,
  getInviteUsesCount,
  isInviteExhausted,
  isViewerInvite,
  loadLocalInvites,
  normalizeInviteCode,
  upsertLocalInvite,
  type CreatorInvite,
} from '@/lib/creatorInvites'
import {
  FOUNDER_COUNT_KEY,
  FOUNDER_NUMBER_KEY,
  IS_WRITER_KEY,
  PRICING_TAGLINE,
  getWriterEntitlement,
  joinFoundersWaitlist,
  type WriterEntitlementState,
} from '@/lib/pricing'
import { WaitlistModal } from '@/components/WaitlistModal'

const FOUNDER_FEATURES = [
  'Read ALL full HaVen books included: Beyond Words Full + I Scream Full',
  'WRITE: Stylus Notes, Novels, Poetry, Lists & Journal — unlimited text',
  'BOARDS: Unlimited Boards, Draw Mode, Stickies, Text, Images, Export PNG/PDF & Story Templates',
  'TOOLS: Dictionary, Transcribe (voice to text) & Text-to-Speech (read aloud)',
  'Publish on HaVen Store and keep 85% of every sale',
  '2GB included for images + audio (text is UNLIMITED)',
]

type InviteStatus =
  | { state: 'none' }
  | { state: 'checking'; code: string }
  | { state: 'valid'; invite: CreatorInvite }
  | { state: 'used'; code: string; invite?: CreatorInvite }
  | { state: 'invalid'; code: string }

export function FoundersInviteView() {
  const [entitlement, setEntitlement] = useState<WriterEntitlementState>({
    isWriter: false,
    founderCount: 0,
    founderNumber: null,
    spotsLeft: 100,
    isFounderAvailable: true,
  })
  const [codeInput, setCodeInput] = useState('')
  const [inviteStatus, setInviteStatus] = useState<InviteStatus>({ state: 'none' })
  const [creatorEmail, setCreatorEmail] = useState('')
  const [redeeming, setRedeeming] = useState(false)
  const [redeemError, setRedeemError] = useState('')
  const [claimedResult, setClaimedResult] = useState<{
    creatorName: string
    code: string
    founderNumber: number
    email?: string
  } | null>(null)
  const [waitlistOpen, setWaitlistOpen] = useState(false)

  async function validateCode(rawCode: string) {
    const normalized = normalizeInviteCode(rawCode)
    if (!normalized) {
      setInviteStatus({ state: 'none' })
      return
    }

    setRedeemError('')
    setInviteStatus({ state: 'checking', code: normalized })

    const localMatch = loadLocalInvites().find(
      (item) => normalizeInviteCode(item.code) === normalized
    )

    try {
      const res = await fetch(`/api/invites?code=${encodeURIComponent(normalized)}`, {
        cache: 'no-store',
      })
      if (res.ok) {
        const data = (await res.json()) as {
          valid: boolean
          reason: 'ok' | 'used' | 'not_found'
          invite: CreatorInvite | null
        }

        if (data.invite) {
          const viewerCode = isViewerInvite(data.invite)
          // Enforce single-use for creator codes; viewer codes remain reusable
          const isUsed = viewerCode ? false : data.invite.used || Boolean(localMatch?.used)
          const mergedInvite: CreatorInvite = {
            ...data.invite,
            kind: viewerCode ? 'viewer' : 'creator',
            used: isUsed,
            usesCount: Math.max(
              getInviteUsesCount(data.invite),
              localMatch ? getInviteUsesCount(localMatch) : 0
            ),
            usedAt: data.invite.usedAt ?? localMatch?.usedAt,
            usedByEmail: data.invite.usedByEmail ?? localMatch?.usedByEmail,
            founderNumber: data.invite.founderNumber ?? localMatch?.founderNumber,
          }
          upsertLocalInvite(mergedInvite)

          if (isInviteExhausted(mergedInvite) || data.reason === 'used') {
            setInviteStatus({ state: 'used', code: normalized, invite: mergedInvite })
            return
          }
          if (mergedInvite.plan !== 'founders') {
            setInviteStatus({ state: 'invalid', code: normalized })
            return
          }
          setInviteStatus({ state: 'valid', invite: mergedInvite })
          return
        }
      }
    } catch {
      // fall through to local check
    }

    if (localMatch) {
      if (isInviteExhausted(localMatch)) {
        setInviteStatus({ state: 'used', code: normalized, invite: localMatch })
      } else if (localMatch.plan !== 'founders') {
        setInviteStatus({ state: 'invalid', code: normalized })
      } else {
        setInviteStatus({ state: 'valid', invite: localMatch })
      }
      return
    }

    setInviteStatus({ state: 'invalid', code: normalized })
  }

  useEffect(() => {
    const sync = () => setEntitlement(getWriterEntitlement())
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('haven-entitlement-change', sync)

    try {
      const params = new URLSearchParams(window.location.search)
      const inviteFromUrl = params.get('invite') || params.get('code') || ''
      if (inviteFromUrl.trim()) {
        const normalized = normalizeInviteCode(inviteFromUrl)
        setCodeInput(normalized)
        void validateCode(normalized)
      }
    } catch {
      // ignore invalid URL params
    }

    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('haven-entitlement-change', sync)
    }
  }, [])

  function handleApplyCode(event: FormEvent) {
    event.preventDefault()
    void validateCode(codeInput)
  }

  async function handleClaimFreeInvite(event: FormEvent) {
    event.preventDefault()
    if (inviteStatus.state !== 'valid') return
    const activeInvite = inviteStatus.invite
    if (isViewerInvite(activeInvite)) return

    // Double-check localStorage single-use guard before redeeming
    const localCheck = loadLocalInvites().find(
      (item) => normalizeInviteCode(item.code) === normalizeInviteCode(activeInvite.code)
    )
    if (localCheck?.used) {
      setInviteStatus({ state: 'used', code: activeInvite.code, invite: localCheck })
      return
    }

    setRedeeming(true)
    setRedeemError('')

    try {
      const currentEnt = getWriterEntitlement()
      const cleanEmail = creatorEmail.trim().toLowerCase()
      let assignedNumber = currentEnt.founderNumber ?? currentEnt.founderCount + 1

      if (cleanEmail) {
        const { entry } = joinFoundersWaitlist(
          cleanEmail,
          `Founders Creator Invite (${activeInvite.code}) — $0 USD`,
          'USD'
        )
        assignedNumber = entry.founderNumber
      }

      const res = await fetch('/api/invites/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeInvite.code,
          email: cleanEmail || undefined,
          founderNumber: assignedNumber,
        }),
      })

      if (res.status === 409) {
        const data = (await res.json()) as { error?: string; invite?: CreatorInvite }
        if (data.invite) upsertLocalInvite(data.invite)
        setInviteStatus({
          state: 'used',
          code: activeInvite.code,
          invite: data.invite ?? { ...activeInvite, used: true },
        })
        setRedeeming(false)
        return
      }

      const redeemedInvite: CreatorInvite = {
        ...activeInvite,
        used: true,
        usesCount: 1,
        usedAt: new Date().toISOString(),
        usedByEmail: cleanEmail || undefined,
        founderNumber: assignedNumber,
      }

      if (res.ok) {
        const data = (await res.json()) as { invite?: CreatorInvite }
        if (data.invite) {
          upsertLocalInvite(data.invite)
        } else {
          upsertLocalInvite(redeemedInvite)
        }
      } else {
        // Still mark used locally so single-use is enforced even if server restarted
        upsertLocalInvite(redeemedInvite)
      }

      // Unlock Writer Studio & assign Founding Writer #X
      try {
        const nextCount = currentEnt.isWriter
          ? currentEnt.founderCount
          : currentEnt.founderCount + 1
        window.localStorage.setItem(IS_WRITER_KEY, 'true')
        window.localStorage.setItem(FOUNDER_COUNT_KEY, String(nextCount))
        window.localStorage.setItem(FOUNDER_NUMBER_KEY, String(assignedNumber))
        window.dispatchEvent(new Event('haven-entitlement-change'))
      } catch {
        // ignore storage errors
      }

      setEntitlement(getWriterEntitlement())
      setClaimedResult({
        creatorName: activeInvite.creatorName,
        code: activeInvite.code,
        founderNumber: assignedNumber,
        email: cleanEmail || undefined,
      })
      setInviteStatus({ state: 'used', code: activeInvite.code, invite: redeemedInvite })
    } catch {
      setRedeemError('Could not complete invite claim. Please try again.')
    } finally {
      setRedeeming(false)
    }
  }

  async function handleViewerWaitlistSubmitted(info: { email: string; founderNumber: number }) {
    if (inviteStatus.state !== 'valid' || !isViewerInvite(inviteStatus.invite)) return
    const activeInvite = inviteStatus.invite
    const nowIso = new Date().toISOString()

    try {
      const res = await fetch('/api/invites/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeInvite.code,
          email: info.email,
          founderNumber: info.founderNumber,
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as { invite?: CreatorInvite }
        if (data.invite) {
          upsertLocalInvite(data.invite)
          setInviteStatus({ state: 'valid', invite: data.invite })
          return
        }
      }
    } catch {
      // fall back to local counter update
    }

    const updatedLocal: CreatorInvite = {
      ...activeInvite,
      kind: 'viewer',
      used: false,
      usesCount: getInviteUsesCount(activeInvite) + 1,
      usedAt: nowIso,
      usedByEmail: info.email,
      founderNumber: info.founderNumber,
      redemptions: [
        { email: info.email, usedAt: nowIso, founderNumber: info.founderNumber },
        ...(activeInvite.redemptions ?? []),
      ],
    }
    upsertLocalInvite(updatedLocal)
    setInviteStatus({ state: 'valid', invite: updatedLocal })
  }

  const activeValidInvite = inviteStatus.state === 'valid' ? inviteStatus.invite : null
  const isFreeCreatorInvite = Boolean(activeValidInvite && !isViewerInvite(activeValidInvite))
  const isViewerDiscount = Boolean(activeValidInvite && isViewerInvite(activeValidInvite))
  const viewerDiscountPercent = isViewerDiscount && activeValidInvite ? activeValidInvite.discountPercent : 0
  const viewerFinalPrice = isViewerDiscount && activeValidInvite
    ? activeValidInvite.finalPriceUsd ??
      calculateDiscountedPriceUsd(activeValidInvite.discountPercent, FOUNDERS_PRICE_USD)
    : FOUNDERS_PRICE_USD
  const viewerFormattedPrice = formatUsd(viewerFinalPrice)

  const waitlistPlanLabel =
    isViewerDiscount && activeValidInvite
      ? `Writer Studio Founder — ${viewerFormattedPrice} ${FOUNDERS_CURRENCY} (Code: ${activeValidInvite.code} · ${viewerDiscountPercent}% Off)`
      : `Writer Studio Founder — $${FOUNDERS_PRICE_USD} ${FOUNDERS_CURRENCY}`

  return (
    <div className="min-h-screen bg-[#fdfbff] text-[#2a1a4a]">
      {/* Top Nav */}
      <header className="sticky top-0 z-30 border-b border-[#e7def3] bg-[#fdfbff]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4">
          <Link href="/library" className="flex shrink-0 items-center gap-2 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ede6f7] text-[#7c5cd6]">
              <BookOpen size={24} strokeWidth={1.8} />
            </span>
            <span className="leading-none">
              <strong className="block text-[19px] font-extrabold tracking-[-0.03em] text-[#2a1a4a]">
                HaVen
              </strong>
              <span className="text-[12px] font-bold tracking-[0.08em] text-[#7c5cd6]">
                FOUNDERS 100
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
            <Link href="/pricing" className="nav-tab">
              <Tag size={17} strokeWidth={1.8} />
              <span>Pricing</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[780px] px-4 py-10 sm:px-6">
        {/* Claimed Success State */}
        {claimedResult ? (
          <section className="rounded-3xl border-2 border-[#C4B5FD] bg-white p-8 text-center shadow-[0_20px_54px_rgba(124,92,214,0.16)]">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#DCFCE7] text-[#14532D]">
              <Check size={28} strokeWidth={2.5} />
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3.5 py-1 text-xs font-extrabold text-[#4C1D95]">
              <Award size={14} className="text-[#8B5CF6]" />
              Creator Invite Redeemed ({claimedResult.code}) · $0 USD
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
              Welcome to HaVen, {claimedResult.creatorName}!
            </h1>
            <p className="mt-2 text-lg font-extrabold text-[#6d28d9]">
              You&apos;re Founding Writer #{claimedResult.founderNumber}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold text-[#5a5566]">
              Your single-use creator invite has been redeemed and Writer Studio is now unlocked
              forever ($0 {FOUNDERS_CURRENCY}).
              {claimedResult.email ? ` Saved with ${claimedResult.email}.` : ''}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/write"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#8B5CF6] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#7c5cd6]"
              >
                <PenLine size={16} />
                Open HaVen Write
              </Link>
              <Link
                href="/boards"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#C4B5FD] bg-[#EDE9FE] px-5 py-3 text-sm font-extrabold text-[#4C1D95] hover:bg-[#DDD6FE]"
              >
                <LayoutGrid size={16} />
                Open Boards
              </Link>
              <Link
                href="/library"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#e4dced] bg-white px-5 py-3 text-sm font-extrabold text-[#5a5566] hover:bg-[#FAF8FF]"
              >
                <Library size={16} />
                Go to Library
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Status Banners for Invite / Viewer Code */}
            {isFreeCreatorInvite && activeValidInvite && (
              <div className="mb-5 rounded-2xl border-2 border-[#86EFAC] bg-[#DCFCE7]/65 p-4 text-[#14532D] shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Gift size={18} />
                  <p className="text-sm font-extrabold">
                    Welcome, {activeValidInvite.creatorName}! Creator Invite{' '}
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
                      {activeValidInvite.code}
                    </code>{' '}
                    applied — 100% OFF!
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold">
                  Your single-use Founders invite waives the ${FOUNDERS_PRICE_USD}{' '}
                  {FOUNDERS_CURRENCY} fee. You pay <strong>$0 {FOUNDERS_CURRENCY}</strong>.
                </p>
              </div>
            )}

            {isViewerDiscount && activeValidInvite && (
              <div className="mb-5 rounded-2xl border-2 border-[#6EE7B7] bg-[#ECFDF5] p-4 text-[#065F46] shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Percent size={18} />
                  <p className="text-sm font-extrabold">
                    Viewer Discount{' '}
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs">
                      {activeValidInvite.code}
                    </code>{' '}
                    applied — {viewerDiscountPercent}% OFF!
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold">
                  Courtesy of {activeValidInvite.creatorName}: your Founders one-time price drops
                  from ${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY} to{' '}
                  <strong>
                    {viewerFormattedPrice} {FOUNDERS_CURRENCY}
                  </strong>
                  .
                </p>
              </div>
            )}

            {inviteStatus.state === 'used' && (
              <div className="mb-5 rounded-2xl border-2 border-[#F9A8D4] bg-[#FCE7F3] p-4 text-[#831843]">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  <p className="text-sm font-extrabold">
                    This invite code ({inviteStatus.code}) has already been used.
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold">
                  Each creator invite code works only once for the Founders plan. Normal Founders
                  pricing (${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}) applies below.
                </p>
              </div>
            )}

            {inviteStatus.state === 'invalid' && (
              <div className="mb-5 rounded-2xl border-2 border-[#F9A8D4] bg-[#FCE7F3] p-4 text-[#831843]">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  <p className="text-sm font-extrabold">
                    Invalid code ({inviteStatus.code}).
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold">
                  Check the code spelling or contact Zoë for a fresh link. Normal Founders pricing
                  (${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}) applies below.
                </p>
              </div>
            )}

            {/* Main Founders 100 Card */}
            <section className="rounded-3xl border-2 border-[#5f42b5] bg-gradient-to-b from-[#7c5cd6] to-[#5837b0] p-7 text-white shadow-[0_24px_54px_rgba(124,92,214,0.32)] sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#5b3bb3]">
                  <Sparkles size={13} />
                  {isFreeCreatorInvite
                    ? 'CREATOR INVITE — 100% OFF'
                    : isViewerDiscount
                      ? `VIEWER DISCOUNT — ${viewerDiscountPercent}% OFF`
                      : 'FOUNDERS 100 — ONE-TIME'}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold text-white">
                  {entitlement.spotsLeft} Founder spots left
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-white sm:text-4xl">
                HaVen Writer Studio — Founders
              </h1>
              <p className="mt-2 text-sm font-semibold text-[#ede3fc]">{PRICING_TAGLINE}</p>

              {/* Price Display: $39 normal, $35.10 / $31.20 with viewer code, OR $0 with creator invite */}
              <div className="mt-6 flex flex-wrap items-baseline gap-3">
                {isFreeCreatorInvite ? (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-white">
                      $0
                    </span>
                    <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#d9f5e5]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-extrabold text-[#e3d3fb] line-through">
                      ${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-black text-[#14532D]">
                      100% OFF
                    </span>
                  </>
                ) : isViewerDiscount ? (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-white">
                      {viewerFormattedPrice}
                    </span>
                    <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#d9f5e5]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-extrabold text-[#e3d3fb] line-through">
                      ${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}
                    </span>
                    <span className="rounded-full bg-[#D1FAE5] px-3 py-0.5 text-xs font-black text-[#065F46]">
                      {viewerDiscountPercent}% OFF
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-white">
                      ${FOUNDERS_PRICE_USD}
                    </span>
                    <span className="text-sm font-extrabold uppercase tracking-[0.08em] text-[#ede3fc]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-extrabold text-[#e3d3fb] line-through">
                      $89 USD
                    </span>
                    <span className="text-xs font-bold text-[#ede3fc]">one-time</span>
                  </>
                )}
              </div>

              <ul className="mt-6 space-y-2.5 text-sm font-bold leading-6 text-[#f6f0ff]">
                {FOUNDER_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check size={16} className="mt-1 shrink-0 text-[#d9f5e5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {isFreeCreatorInvite && activeValidInvite ? (
                <form onSubmit={handleClaimFreeInvite} className="mt-7 space-y-3">
                  <label className="relative block">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c5cd6]"
                    />
                    <input
                      type="email"
                      value={creatorEmail}
                      onChange={(event) => setCreatorEmail(event.target.value)}
                      placeholder="Your email (optional — saves your Founding Writer #)"
                      className="h-12 w-full rounded-2xl border border-white/40 bg-white pl-10 pr-4 text-sm font-semibold text-[#2a1a4a] outline-none placeholder:text-[#8f7fa5] focus:ring-4 focus:ring-white/30"
                    />
                  </label>

                  {redeemError && (
                    <p className="rounded-xl bg-[#FCE7F3] px-3.5 py-2 text-xs font-extrabold text-[#831843]">
                      {redeemError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={redeeming}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-extrabold text-[#5b3bb3] shadow-[0_12px_28px_rgba(42,26,74,0.24)] transition hover:-translate-y-0.5 hover:bg-[#f6effe] disabled:opacity-60"
                  >
                    <Gift size={17} />
                    {redeeming
                      ? 'Claiming your Founders spot...'
                      : 'Claim Free Founders Spot — $0 USD'}
                  </button>
                  <p className="text-center text-[11px] font-bold text-[#e3d3fb]">
                    Single-use creator code ({activeValidInvite.code}) · Cannot be reused once
                    claimed
                  </p>
                </form>
              ) : (
                <div className="mt-7 space-y-2">
                  <button
                    type="button"
                    onClick={() => setWaitlistOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-extrabold text-[#5b3bb3] shadow-[0_12px_28px_rgba(42,26,74,0.24)] transition hover:-translate-y-0.5 hover:bg-[#f6effe]"
                  >
                    {isViewerDiscount
                      ? `Claim Founder — ${viewerFormattedPrice} ${FOUNDERS_CURRENCY} (${viewerDiscountPercent}% Off)`
                      : `Claim Founder — $${FOUNDERS_PRICE_USD} ${FOUNDERS_CURRENCY}`}
                  </button>
                  {isViewerDiscount && activeValidInvite && (
                    <p className="text-center text-[11px] font-bold text-[#d9f5e5]">
                      Viewer code {activeValidInvite.code} applied · Locks in your{' '}
                      {viewerDiscountPercent}% off Founders discount
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Manual Invite / Viewer Code Box */}
            <section className="mt-6 rounded-2xl border border-[#e4dced] bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#7b6e91]">
                Have a Creator or Viewer Code?
              </p>
              <form onSubmit={handleApplyCode} className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. SARAH-FREE or SARAH10)"
                  className="h-11 flex-1 rounded-xl border border-[#ded2ed] bg-[#fdfbff] px-3.5 font-mono text-sm font-bold uppercase text-[#2a1a4a] outline-none placeholder:font-sans placeholder:normal-case placeholder:text-[#9b8bad] focus:border-[#8B5CF6] focus:bg-white"
                />
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-[#EDE9FE] px-5 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#DDD6FE]"
                >
                  Apply Code
                </button>
              </form>
              <p className="mt-2 text-[11px] font-semibold text-[#8f7fa5]">
                Creator invite codes are single-use (100% off). Viewer codes give 10% or 20% off
                the Founders plan and can be used multiple times.
              </p>
            </section>
          </>
        )}
      </main>

      <WaitlistModal
        open={waitlistOpen}
        planLabel={waitlistPlanLabel}
        currency="USD"
        onClose={() => setWaitlistOpen(false)}
        onSubmitted={(info) => void handleViewerWaitlistSubmitted(info)}
      />
    </div>
  )
}
