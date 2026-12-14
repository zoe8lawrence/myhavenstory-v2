'use client'

import { FormEvent, useState } from 'react'
import { Award, Check, Mail, Sparkles, X } from 'lucide-react'
import { type CurrencyCode, joinFoundersWaitlist } from '@/lib/pricing'

type WaitlistModalProps = {
  open: boolean
  planLabel: string
  currency: CurrencyCode
  onClose: () => void
  onSubmitted?: (info: { email: string; founderNumber: number }) => void
}

export function WaitlistModal({
  open,
  planLabel,
  currency,
  onClose,
  onSubmitted,
}: WaitlistModalProps) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [founderNumber, setFounderNumber] = useState<number | null>(null)

  if (!open) return null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!email.trim()) return
    const { entry } = joinFoundersWaitlist(email, planLabel, currency)
    setFounderNumber(entry.founderNumber)
    setSubmitted(true)
    onSubmitted?.({ email: entry.email, founderNumber: entry.founderNumber })
  }

  function handleClose() {
    setSubmitted(false)
    setFounderNumber(null)
    setEmail('')
    onClose()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="waitlist-modal-title">
      <div className="modal-card !w-[min(100%,460px)]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ede6f7] px-3 py-1 text-[11px] font-extrabold text-[#6848c2]">
            <Sparkles size={13} />
            PayFast &amp; Stripe Launch
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#8f7fa5] hover:bg-[#f3edfb]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="waitlist-modal-title" className="mt-3 text-xl font-extrabold text-[#2a1a4a]">
          Payments open soon — Join Waitlist
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[#6b5f7e]">
          Selected: <strong className="font-extrabold text-[#5b3bb3]">{planLabel}</strong>. Leave your email and we will notify you the moment PayFast / Stripe checkout opens so you can lock in your one-time spot.
        </p>

        {submitted ? (
          <div className="mt-5 rounded-2xl border border-[#C4B5FD] bg-[#EDE9FE]/60 p-5 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#8B5CF6] text-white shadow-sm">
              <Check size={20} />
            </span>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-extrabold text-[#4C1D95] shadow-sm ring-1 ring-[#C4B5FD]">
              <Award size={14} className="text-[#8B5CF6]" />
              Founders Waitlist Confirmed
            </p>
            <p className="mt-2.5 text-lg font-extrabold text-[#2a1a4a]">
              You&apos;re Founding Writer #{founderNumber ?? 1}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#5a5566]">
              Saved <strong>{email.trim().toLowerCase()}</strong> as Founding Writer #{founderNumber ?? 1} — we&apos;ll email you as soon as payments open.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 w-full rounded-xl bg-[#7c5cd6] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#6848c2]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label className="relative block">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8f7fa5]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-[#ded2ed] bg-white pl-10 pr-3.5 text-sm font-semibold text-[#2a1a4a] outline-none focus:border-[#7c5cd6] focus:ring-4 focus:ring-[#c9a7eb]/25"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#7c5cd6] px-4 py-3 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(124,92,214,0.22)] transition hover:bg-[#6848c2]"
            >
              Join Waitlist
            </button>

            <p className="text-center text-[11px] font-bold text-[#8f7fa5]">
              Pay once. Yours forever. No subscription. No monthly fees.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
