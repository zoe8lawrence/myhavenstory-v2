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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6E9EB] px-3 py-1 text-[11px] font-bold text-[#2C1E16]">
            <Sparkles size={13} className="text-[#C98992]" />
            PayFast &amp; Stripe Launch
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#8C7769] hover:bg-[#F4ECE2] hover:text-[#2C1E16]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <h2 id="waitlist-modal-title" className="font-serif-brand mt-3 text-[20px] font-bold text-[#2C1E16]">
          Payments open soon — Join Waitlist
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#6E5A4E]">
          Selected: <strong className="font-bold text-[#2C1E16]">{planLabel}</strong>. Leave your email and we will notify you the moment PayFast / Stripe checkout opens so you can lock in your one-time spot.
        </p>

        {submitted ? (
          <div className="mt-5 rounded-2xl border border-[#E8DDD1] bg-[#FAF6F0] p-5 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#2C1E16] text-[#FFFDF9] shadow-sm">
              <Check size={20} />
            </span>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F6E9EB] px-3.5 py-1 text-[11px] font-bold text-[#2C1E16]">
              <Award size={14} className="text-[#C98992]" />
              Founders Waitlist Confirmed
            </p>
            <p className="font-serif-brand mt-2.5 text-[20px] font-bold text-[#2C1E16]">
              You&apos;re Founding Writer #{founderNumber ?? 1}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6E5A4E]">
              Saved <strong>{email.trim().toLowerCase()}</strong> as Founding Writer #{founderNumber ?? 1} — we&apos;ll email you as soon as payments open.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 h-10 w-full rounded-xl bg-[#2C1E16] px-4 text-xs font-bold text-[#FFFDF9] hover:bg-[#1E140E]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label className="relative block">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7769]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-xl border border-[#D8C9B8] bg-[#FAF6F0] pl-10 pr-3.5 text-sm font-medium text-[#2C1E16] outline-none focus:border-[#C98992] focus:bg-[#FFFDF9]"
              />
            </label>

            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#2C1E16] px-4 text-sm font-bold text-[#FFFDF9] transition hover:bg-[#1E140E]"
            >
              Join Waitlist
            </button>

            <p className="text-center text-[11px] font-semibold text-[#8C7769]">
              Pay once. Yours forever. No subscription. No monthly fees.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
