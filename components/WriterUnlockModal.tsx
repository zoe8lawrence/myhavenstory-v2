'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Lock, Sparkles, X } from 'lucide-react'
import {
  FOUNDER_SPOT_LIMIT,
  PRICING_TAGLINE,
  getActiveWriterPrice,
  getWriterEntitlement,
  loadSavedCurrency,
  type CurrencyCode,
} from '@/lib/pricing'
import { WaitlistModal } from '@/components/WaitlistModal'

type WriterUnlockModalProps = {
  open: boolean
  featureName?: string
  onClose: () => void
}

export function WriterUnlockModal({ open, featureName, onClose }: WriterUnlockModalProps) {
  const [founderCount, setFounderCount] = useState(0)
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [waitlistOpen, setWaitlistOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const ent = getWriterEntitlement()
    setFounderCount(ent.founderCount)
    setCurrency(loadSavedCurrency())
  }, [open])

  if (!open) return null

  const active = getActiveWriterPrice(currency, founderCount)
  const spotsLeft = Math.max(0, FOUNDER_SPOT_LIMIT - founderCount)

  return (
    <>
      <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="writer-unlock-title">
        <div className="modal-card !w-[min(100%,480px)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ede6f7] px-3 py-1 text-[11px] font-extrabold text-[#6848c2]">
              <Lock size={13} />
              Writer Studio Feature
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-[#8f7fa5] hover:bg-[#f3edfb]"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          <h2 id="writer-unlock-title" className="mt-3 text-xl font-extrabold text-[#2a1a4a]">
            Unlock with Writer Studio — {active.label}
          </h2>

          {featureName && (
            <p className="mt-1.5 text-sm font-semibold text-[#5a5566]">
              <strong className="font-extrabold text-[#5b3bb3]">{featureName}</strong> is included in Writer Studio.
            </p>
          )}

          <div className="mt-4 rounded-2xl border border-[#dfd2ef] bg-[#f8f3fd] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#6848c2]">
                {active.isFounder ? 'FOUNDER PRICE — 100 spots only' : 'Writer Studio — One-Time'}
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#5b3bb3]">
                {spotsLeft} Founder spots left
              </span>
            </div>
            <ul className="mt-3 space-y-2 text-xs font-bold text-[#4e435c]">
              <li className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[#7c5cd6]" />
                Full Write Studio (Novels, Poetry, Screenwriting, Lists, Journal)
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[#7c5cd6]" />
                Unlimited Boards, Draw Mode, Stickies, Images, Templates &amp; PNG/PDF Export
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[#7c5cd6]" />
                Dictionary, Transcribe (voice to text) &amp; Text-to-Speech
              </li>
              <li className="flex items-center gap-2">
                <Check size={14} className="shrink-0 text-[#7c5cd6]" />
                All full HaVen books included + 2GB image/audio storage (unlimited text)
              </li>
            </ul>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setWaitlistOpen(true)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7c5cd6] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.22)] transition hover:bg-[#6848c2]"
            >
              <Sparkles size={15} />
              {active.isFounder ? `Claim Founder — ${active.price}` : `Buy Writer Studio — ${active.price}`}
            </button>
            <Link
              href="/pricing"
              onClick={onClose}
              className="button-secondary !py-3 !text-xs"
            >
              See Pricing
            </Link>
          </div>

          <p className="mt-3 text-center text-[11px] font-semibold text-[#8f7fa5]">
            {PRICING_TAGLINE}
          </p>
        </div>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        planLabel={active.isFounder ? `Writer Studio Founder — ${active.price}` : `Writer Studio — ${active.price}`}
        currency={currency}
        onClose={() => setWaitlistOpen(false)}
      />
    </>
  )
}
