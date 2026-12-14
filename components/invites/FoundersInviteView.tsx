'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  Award,
  Check,
  Gift,
  LayoutGrid,
  Library,
  Mail,
  PenLine,
  Percent,
  Sparkles,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'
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
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="none" maxWidthClass="max-w-[1360px]" />

      <main className="mx-auto max-w-[780px] px-4 py-10 sm:px-6">
        {/* Claimed Success State */}
        {claimedResult ? (
          <section className="rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-7 text-center shadow-[0_14px_38px_rgba(74,59,122,0.08)]">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E6E0FF] text-[#4A3B7A]">
              <Check size={28} strokeWidth={2.5} />
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3.5 py-1 text-xs font-bold text-[#4A3B7A]">
              <Award size={14} className="text-[#B8A9E6]" />
              Creator Invite Redeemed ({claimedResult.code}) · $0 USD
            </span>
            <h1 className="font-serif-brand mt-3 text-[28px] font-bold leading-tight text-[#4A3B7A]">
              Welcome to HaVen, {claimedResult.creatorName}!
            </h1>
            <p className="mt-2 text-lg font-bold text-[#4A3B7A]">
              You&apos;re Founding Writer #{claimedResult.founderNumber}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-[#6B5B9A]">
              Your single-use creator invite has been redeemed and Writer Studio is now unlocked
              forever ($0 {FOUNDERS_CURRENCY}).
              {claimedResult.email ? ` Saved with ${claimedResult.email}.` : ''}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/write"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#4A3B7A] px-5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
              >
                <PenLine size={16} />
                Open HaVen Write
              </Link>
              <Link
                href="/boards"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-5 text-sm font-bold text-[#4A3B7A] hover:border-[#B8A9E6]"
              >
                <LayoutGrid size={16} />
                Open Boards
              </Link>
              <Link
                href="/library"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] px-5 text-sm font-bold text-[#6B5B9A] hover:text-[#4A3B7A]"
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
              <div className="mb-5 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF] p-5 text-[#4A3B7A]">
                <div className="flex flex-wrap items-center gap-2">
                  <Gift size={18} className="text-[#B8A9E6]" />
                  <p className="text-sm font-bold">
                    Welcome, {activeValidInvite.creatorName}! Creator Invite{' '}
                    <code className="rounded bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs">
                      {activeValidInvite.code}
                    </code>{' '}
                    applied — 100% OFF!
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#6B5B9A]">
                  Your single-use Founders invite waives the ${FOUNDERS_PRICE_USD}{' '}
                  {FOUNDERS_CURRENCY} fee. You pay <strong>$0 {FOUNDERS_CURRENCY}</strong>.
                </p>
              </div>
            )}

            {isViewerDiscount && activeValidInvite && (
              <div className="mb-5 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF] p-5 text-[#4A3B7A]">
                <div className="flex flex-wrap items-center gap-2">
                  <Percent size={18} className="text-[#B8A9E6]" />
                  <p className="text-sm font-bold">
                    Viewer Discount{' '}
                    <code className="rounded bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs">
                      {activeValidInvite.code}
                    </code>{' '}
                    applied — {viewerDiscountPercent}% OFF!
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#6B5B9A]">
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
              <div className="mb-5 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF] p-5 text-[#4A3B7A]">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  <p className="text-sm font-bold">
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
              <div className="mb-5 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF] p-5 text-[#4A3B7A]">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} />
                  <p className="text-sm font-bold">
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
            <section className="rounded-2xl border border-[#4A3B7A] bg-[#4A3B7A] p-7 text-[#FFFFFF] shadow-[0_18px_44px_rgba(74,59,122,0.2)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A3B7A]">
                  <Sparkles size={13} className="text-[#B8A9E6]" />
                  {isFreeCreatorInvite
                    ? 'CREATOR INVITE — 100% OFF'
                    : isViewerDiscount
                      ? `VIEWER DISCOUNT — ${viewerDiscountPercent}% OFF`
                      : 'FOUNDERS 100 — ONE-TIME'}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-[#FFFFFF]">
                  {entitlement.spotsLeft} Founder spots left
                </span>
              </div>

              <h1 className="font-serif-brand mt-4 text-[28px] font-bold leading-tight text-[#FFFFFF]">
                HaVen Writer Studio — Founders
              </h1>
              <p className="mt-2 text-sm font-medium text-[#DDD5F7]">{PRICING_TAGLINE}</p>

              {/* Price Display */}
              <div className="mt-6 flex flex-wrap items-baseline gap-3">
                {isFreeCreatorInvite ? (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-[#FFFFFF]">
                      $0
                    </span>
                    <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#E6E0FF]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-bold text-[#CBB8AA] line-through">
                      ${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}
                    </span>
                    <span className="rounded-full bg-[#E6E0FF] px-3 py-0.5 text-xs font-bold text-[#4A3B7A]">
                      100% OFF
                    </span>
                  </>
                ) : isViewerDiscount ? (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-[#FFFFFF]">
                      {viewerFormattedPrice}
                    </span>
                    <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#E6E0FF]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-bold text-[#CBB8AA] line-through">
                      ${FOUNDERS_PRICE_USD} {FOUNDERS_CURRENCY}
                    </span>
                    <span className="rounded-full bg-[#E6E0FF] px-3 py-0.5 text-xs font-bold text-[#4A3B7A]">
                      {viewerDiscountPercent}% OFF
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-5xl font-extrabold tracking-[-0.04em] text-[#FFFFFF]">
                      ${FOUNDERS_PRICE_USD}
                    </span>
                    <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#DDD5F7]">
                      {FOUNDERS_CURRENCY}
                    </span>
                    <span className="text-xl font-bold text-[#CBB8AA] line-through">
                      $89 USD
                    </span>
                    <span className="text-xs font-semibold text-[#DDD5F7]">one-time</span>
                  </>
                )}
              </div>

              <ul className="mt-6 space-y-2.5 text-sm font-medium leading-6 text-[#F5EFE7]">
                {FOUNDER_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check size={16} className="mt-1 shrink-0 text-[#B8A9E6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {isFreeCreatorInvite && activeValidInvite ? (
                <form onSubmit={handleClaimFreeInvite} className="mt-7 space-y-3">
                  <label className="relative block">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7E6DB0]"
                    />
                    <input
                      type="email"
                      value={creatorEmail}
                      onChange={(event) => setCreatorEmail(event.target.value)}
                      placeholder="Your email (optional — saves your Founding Writer #)"
                      className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] pl-10 pr-4 text-sm font-medium text-[#4A3B7A] outline-none placeholder:text-[#7E6DB0] focus:border-[#B8A9E6]"
                    />
                  </label>

                  {redeemError && (
                    <p className="rounded-xl bg-[#E6E0FF] px-3.5 py-2 text-xs font-bold text-[#4A3B7A]">
                      {redeemError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={redeeming}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 text-sm font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF] disabled:opacity-60"
                  >
                    <Gift size={16} />
                    {redeeming
                      ? 'Claiming your Founders spot...'
                      : 'Claim Free Founders Spot — $0 USD'}
                  </button>
                  <p className="text-center text-[11px] font-semibold text-[#DDD5F7]">
                    Single-use creator code ({activeValidInvite.code}) · Cannot be reused once
                    claimed
                  </p>
                </form>
              ) : (
                <div className="mt-7 space-y-2">
                  <button
                    type="button"
                    onClick={() => setWaitlistOpen(true)}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-5 text-sm font-bold text-[#4A3B7A] transition hover:bg-[#E6E0FF]"
                  >
                    {isViewerDiscount
                      ? `Claim Founder — ${viewerFormattedPrice} ${FOUNDERS_CURRENCY} (${viewerDiscountPercent}% Off)`
                      : `Claim Founder — $${FOUNDERS_PRICE_USD} ${FOUNDERS_CURRENCY}`}
                  </button>
                  {isViewerDiscount && activeValidInvite && (
                    <p className="text-center text-[11px] font-semibold text-[#E6E0FF]">
                      Viewer code {activeValidInvite.code} applied · Locks in your{' '}
                      {viewerDiscountPercent}% off Founders discount
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Manual Invite / Viewer Code Box */}
            <section className="mt-6 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#7E6DB0]">
                Have a Creator or Viewer Code?
              </p>
              <form onSubmit={handleApplyCode} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. SARAH-FREE or SARAH10)"
                  className="h-10 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-3.5 font-mono text-sm font-bold uppercase text-[#4A3B7A] outline-none placeholder:font-sans placeholder:normal-case placeholder:text-[#8E80BA] focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#4A3B7A] px-5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
                >
                  Apply Code
                </button>
              </form>
              <p className="mt-2.5 text-[11px] font-medium text-[#7E6DB0]">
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
