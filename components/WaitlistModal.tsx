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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3 py-1 text-[11px] font-bold text-[#4A3B7A]">
            <Sparkles size={13} className="text-[#B8A9E6]" />
            PayFast &amp; Stripe Launch
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#7E6DB0] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="waitlist-modal-title" className="font-serif-brand mt-3 text-[20px] font-bold text-[#4A3B7A]">
          Payments open soon — Join Waitlist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#6B5B9A]">
          Selected: <strong className="font-bold text-[#4A3B7A]">{planLabel}</strong>. Leave your email and we will notify you the moment PayFast / Stripe checkout opens so you can lock in your one-time spot.
        </p>

        {submitted ? (
          <div className="mt-5 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-5 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#4A3B7A] text-[#FFFFFF] shadow-sm">
              <Check size={20} />
            </span>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3.5 py-1 text-[11px] font-bold text-[#4A3B7A]">
              <Award size={14} className="text-[#B8A9E6]" />
              Founders Waitlist Confirmed
            </p>
            <p className="font-serif-brand mt-2.5 text-[20px] font-bold text-[#4A3B7A]">
              You&apos;re Founding Writer #{founderNumber ?? 1}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
              Saved <strong>{email.trim().toLowerCase()}</strong> as Founding Writer #{founderNumber ?? 1} — we&apos;ll email you as soon as payments open.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 h-10 w-full rounded-xl bg-[#4A3B7A] px-4 text-xs font-bold text-[#FFFFFF] hover:bg-[#3A2D63]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label className="relative block">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7E6DB0]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] pl-10 pr-3.5 text-sm font-medium text-[#4A3B7A] outline-none focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
              />
            </label>

            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#4A3B7A] px-4 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63]"
            >
              Join Waitlist
            </button>

            <p className="text-center text-[11px] font-semibold text-[#7E6DB0]">
              Pay once. Yours forever. No subscription. No monthly fees.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
