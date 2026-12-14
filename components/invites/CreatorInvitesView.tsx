'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Gift,
  Infinity as InfinityIcon,
  KeyRound,
  Link2,
  Lock,
  Percent,
  RefreshCw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { SiteNav } from '@/components/SiteNav'
import {
  buildMagicInviteLink,
  calculateDiscountedPriceUsd,
  deleteLocalInvite,
  formatUsd,
  FOUNDERS_PRICE_USD,
  generateCreatorCode,
  generateViewerCode,
  getInviteUsesCount,
  isViewerInvite,
  loadLocalInvites,
  mergeInviteLists,
  saveLocalInvites,
  upsertLocalInvite,
  type CreatorInvite,
  type ViewerDiscountPercent,
} from '@/lib/creatorInvites'

type CreatorFilterMode = 'all' | 'unused' | 'used'
type ViewerFilterMode = 'all' | '10' | '20'

export function CreatorInvitesView() {
  const [authChecked, setAuthChecked] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  // Generator 1: Single-use 100% off Creator Invites
  const [creatorName, setCreatorName] = useState('')
  const [latestInvite, setLatestInvite] = useState<CreatorInvite | null>(null)
  const [creatorFilter, setCreatorFilter] = useState<CreatorFilterMode>('all')
  const [creating, setCreating] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Generator 2: Multi-use 10% / 20% off Viewer Codes
  const [viewerCreatorName, setViewerCreatorName] = useState('')
  const [viewerDiscount, setViewerDiscount] = useState<ViewerDiscountPercent>(10)
  const [viewerCustomCode, setViewerCustomCode] = useState('')
  const [latestViewerInvite, setLatestViewerInvite] = useState<CreatorInvite | null>(null)
  const [viewerFilter, setViewerFilter] = useState<ViewerFilterMode>('all')
  const [creatingViewer, setCreatingViewer] = useState(false)
  const [viewerErrorMsg, setViewerErrorMsg] = useState('')

  const [invites, setInvites] = useState<CreatorInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedKey, setCopiedKey] = useState('')

  async function refreshInvites() {
    setLoading(true)
    const local = loadLocalInvites()
    try {
      const res = await fetch('/api/invites', { cache: 'no-store' })
      if (res.status === 401) {
        setIsUnlocked(false)
        setLoading(false)
        return
      }
      if (res.ok) {
        const data = (await res.json()) as { invites?: CreatorInvite[] }
        const merged = mergeInviteLists(data.invites ?? [], local)
        saveLocalInvites(merged)
        setInvites(merged)
      } else {
        setInvites(local)
      }
    } catch {
      setInvites(local)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function checkAuth() {
      try {
        const res = await fetch('/api/invites/auth', { cache: 'no-store' })
        if (res.ok) {
          const data = (await res.json()) as { authenticated?: boolean }
          if (active && data.authenticated) {
            setIsUnlocked(true)
          }
        }
      } catch {
        // stay locked on error
      } finally {
        if (active) setAuthChecked(true)
      }
    }
    void checkAuth()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isUnlocked) return
    void refreshInvites()
    const onSync = () => {
      setInvites(loadLocalInvites())
    }
    window.addEventListener('storage', onSync)
    window.addEventListener('haven-invites-change', onSync)
    return () => {
      window.removeEventListener('storage', onSync)
      window.removeEventListener('haven-invites-change', onSync)
    }
  }, [isUnlocked])

  async function handleUnlock(event: FormEvent) {
    event.preventDefault()
    if (!passwordInput.trim()) {
      setAuthError('Enter your admin password to unlock.')
      return
    }
    setAuthLoading(true)
    setAuthError('')
    try {
      const res = await fetch('/api/invites/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      })
      const data = (await res.json()) as { authenticated?: boolean; error?: string }
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || 'Incorrect admin password. Please try again.')
        return
      }
      setPasswordInput('')
      setIsUnlocked(true)
    } catch {
      setAuthError('Could not verify password. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  async function handleLock() {
    try {
      await fetch('/api/invites/auth', { method: 'DELETE' })
    } catch {
      // ignore
    }
    setIsUnlocked(false)
    setLatestInvite(null)
    setLatestViewerInvite(null)
    setInvites([])
  }

  async function handleGenerateCreator(event: FormEvent) {
    event.preventDefault()
    const cleanName = creatorName.trim()
    if (!cleanName) {
      setErrorMsg("Enter a creator's name first (e.g. Sarah).")
      return
    }
    setErrorMsg('')
    setCreating(true)

    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorName: cleanName, kind: 'creator', discountPercent: 100 }),
      })

      if (res.status === 401) {
        setIsUnlocked(false)
        setCreating(false)
        return
      }

      let created: CreatorInvite
      if (res.ok) {
        const data = (await res.json()) as { invite: CreatorInvite }
        created = data.invite
      } else {
        const code = generateCreatorCode(
          cleanName,
          invites.map((i) => i.code)
        )
        created = {
          id: `inv-${Date.now().toString(36)}`,
          code,
          creatorName: cleanName,
          kind: 'creator',
          plan: 'founders',
          discountPercent: 100,
          normalPriceUsd: FOUNDERS_PRICE_USD,
          finalPriceUsd: 0,
          currency: 'USD',
          used: false,
          maxUses: 1,
          usesCount: 0,
          createdAt: new Date().toISOString(),
        }
      }

      const next = upsertLocalInvite(created)
      setInvites(next)
      setLatestInvite(created)
      setCreatorName('')
    } catch {
      const code = generateCreatorCode(
        cleanName,
        invites.map((i) => i.code)
      )
      const created: CreatorInvite = {
        id: `inv-${Date.now().toString(36)}`,
        code,
        creatorName: cleanName,
        kind: 'creator',
        plan: 'founders',
        discountPercent: 100,
        normalPriceUsd: FOUNDERS_PRICE_USD,
        finalPriceUsd: 0,
        currency: 'USD',
        used: false,
        maxUses: 1,
        usesCount: 0,
        createdAt: new Date().toISOString(),
      }
      const next = upsertLocalInvite(created)
      setInvites(next)
      setLatestInvite(created)
      setCreatorName('')
    } finally {
      setCreating(false)
    }
  }

  async function handleGenerateViewer(event: FormEvent) {
    event.preventDefault()
    const cleanName = viewerCreatorName.trim()
    if (!cleanName) {
      setViewerErrorMsg("Enter a creator's name first (e.g. Sarah).")
      return
    }
    setViewerErrorMsg('')
    setCreatingViewer(true)

    const cleanCustom = viewerCustomCode.trim() || undefined

    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorName: cleanName,
          kind: 'viewer',
          discountPercent: viewerDiscount,
          customCode: cleanCustom,
        }),
      })

      if (res.status === 401) {
        setIsUnlocked(false)
        setCreatingViewer(false)
        return
      }

      let created: CreatorInvite
      if (res.ok) {
        const data = (await res.json()) as { invite: CreatorInvite }
        created = data.invite
      } else {
        const code = generateViewerCode(
          cleanName,
          viewerDiscount,
          invites.map((i) => i.code),
          cleanCustom
        )
        created = {
          id: `vwr-${Date.now().toString(36)}`,
          code,
          creatorName: cleanName,
          kind: 'viewer',
          plan: 'founders',
          discountPercent: viewerDiscount,
          normalPriceUsd: FOUNDERS_PRICE_USD,
          finalPriceUsd: calculateDiscountedPriceUsd(viewerDiscount, FOUNDERS_PRICE_USD),
          currency: 'USD',
          used: false,
          maxUses: null,
          usesCount: 0,
          redemptions: [],
          createdAt: new Date().toISOString(),
        }
      }

      const next = upsertLocalInvite(created)
      setInvites(next)
      setLatestViewerInvite(created)
      setViewerCreatorName('')
      setViewerCustomCode('')
    } catch {
      const code = generateViewerCode(
        cleanName,
        viewerDiscount,
        invites.map((i) => i.code),
        cleanCustom
      )
      const created: CreatorInvite = {
        id: `vwr-${Date.now().toString(36)}`,
        code,
        creatorName: cleanName,
        kind: 'viewer',
        plan: 'founders',
        discountPercent: viewerDiscount,
        normalPriceUsd: FOUNDERS_PRICE_USD,
        finalPriceUsd: calculateDiscountedPriceUsd(viewerDiscount, FOUNDERS_PRICE_USD),
        currency: 'USD',
        used: false,
        maxUses: null,
        usesCount: 0,
        redemptions: [],
        createdAt: new Date().toISOString(),
      }
      const next = upsertLocalInvite(created)
      setInvites(next)
      setLatestViewerInvite(created)
      setViewerCreatorName('')
      setViewerCustomCode('')
    } finally {
      setCreatingViewer(false)
    }
  }

  async function handleDelete(invite: CreatorInvite) {
    const isViewer = isViewerInvite(invite)
    if (!isViewer && invite.used) return
    const promptText = isViewer
      ? `Delete reusable viewer code ${invite.code} (${invite.discountPercent}% off for ${invite.creatorName}'s viewers)?`
      : `Delete unused invite code ${invite.code} for ${invite.creatorName}?`
    if (!window.confirm(promptText)) {
      return
    }
    try {
      await fetch(`/api/invites?code=${encodeURIComponent(invite.code)}`, {
        method: 'DELETE',
      })
    } catch {
      // still remove locally
    }
    const next = deleteLocalInvite(invite.code)
    setInvites(next)
    if (latestInvite?.code === invite.code) {
      setLatestInvite(null)
    }
    if (latestViewerInvite?.code === invite.code) {
      setLatestViewerInvite(null)
    }
  }

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard?.writeText(value)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(''), 1800)
    } catch {
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(''), 1800)
    }
  }

  const creatorInvites = useMemo(
    () => invites.filter((i) => !isViewerInvite(i)),
    [invites]
  )
  const viewerInvites = useMemo(
    () => invites.filter((i) => isViewerInvite(i)),
    [invites]
  )

  const unusedCreatorCount = useMemo(
    () => creatorInvites.filter((i) => !i.used).length,
    [creatorInvites]
  )
  const usedCreatorCount = useMemo(
    () => creatorInvites.filter((i) => i.used).length,
    [creatorInvites]
  )
  const filteredCreatorInvites = useMemo(() => {
    if (creatorFilter === 'unused') return creatorInvites.filter((i) => !i.used)
    if (creatorFilter === 'used') return creatorInvites.filter((i) => i.used)
    return creatorInvites
  }, [creatorInvites, creatorFilter])

  const totalViewerUses = useMemo(
    () => viewerInvites.reduce((sum, item) => sum + getInviteUsesCount(item), 0),
    [viewerInvites]
  )
  const filteredViewerInvites = useMemo(() => {
    if (viewerFilter === '10') return viewerInvites.filter((i) => i.discountPercent === 10)
    if (viewerFilter === '20') return viewerInvites.filter((i) => i.discountPercent === 20)
    return viewerInvites
  }, [viewerInvites, viewerFilter])

  const previewViewerCode = useMemo(() => {
    if (!viewerCreatorName.trim() && !viewerCustomCode.trim()) {
      return `SARAH${viewerDiscount}`
    }
    return generateViewerCode(
      viewerCreatorName.trim() || 'Sarah',
      viewerDiscount,
      invites.map((i) => i.code),
      viewerCustomCode.trim() || undefined
    )
  }, [viewerCreatorName, viewerDiscount, viewerCustomCode, invites])

  const viewerFinalPrice10 = calculateDiscountedPriceUsd(10, FOUNDERS_PRICE_USD)
  const viewerFinalPrice20 = calculateDiscountedPriceUsd(20, FOUNDERS_PRICE_USD)

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
        <SiteNav active="none" maxWidthClass="max-w-[1360px]" />
        <div className="flex min-h-[70vh] items-center justify-center p-6">
          <div className="h-44 w-full max-w-md animate-pulse rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF]" />
        </div>
      </div>
    )
  }

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
        <SiteNav active="none" maxWidthClass="max-w-[1360px]" />
        <div className="flex flex-col items-center justify-center px-4 py-14">
          <div className="w-full max-w-md rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-7 text-center shadow-[0_14px_38px_rgba(74,59,122,0.08)]">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#E6E0FF] text-[#4A3B7A]">
              <Lock size={24} />
            </span>
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3 py-1 text-[11px] font-bold text-[#4A3B7A]">
              <KeyRound size={12} className="text-[#B8A9E6]" />
              Private Admin Area
            </span>
            <h1 className="font-serif-brand mt-3 text-[28px] font-bold leading-tight text-[#4A3B7A]">
              Creator Invites
            </h1>
            <p className="mt-1.5 text-xs font-medium leading-5 text-[#6B5B9A]">
              This page is private. Enter your admin password to generate and track 100% off creator
              invites and reusable 10% / 20% off viewer discount codes.
            </p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-3 text-left">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(event) => {
                    setPasswordInput(event.target.value)
                    if (authError) setAuthError('')
                  }}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  aria-label="Admin password"
                  className="h-10 w-full rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] pl-4 pr-11 text-sm font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#7E6DB0] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {authError && (
                <p className="rounded-xl border border-[#E8D5D8] bg-[#E6E0FF] px-3.5 py-2 text-xs font-bold text-[#4A3B7A]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63] disabled:opacity-50"
              >
                <Lock size={15} />
                {authLoading ? 'Unlocking...' : 'Unlock Creator Invites'}
              </button>
            </form>

            <div className="mt-5 border-t border-[#E6E0FF] pt-4 text-center">
              <Link
                href="/founders"
                className="text-xs font-bold text-[#6B5B9A] hover:text-[#4A3B7A] hover:underline"
              >
                Looking to join HaVen Founders ($39 USD)? Go to /founders →
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F3F0FF] text-[#4A3B7A]">
      <SiteNav active="none" maxWidthClass="max-w-[1360px]" />

      <main className="mx-auto max-w-[1060px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Generator 1: Single-Use 100% Off Creator Invites */}
        <section className="rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
                <Gift size={13} className="text-[#B8A9E6]" />
                Founders 100 · Single-Use 100% Off ($39 USD → $0 USD)
              </span>
              <h1 className="font-serif-brand mt-3 text-[28px] font-bold leading-tight text-[#4A3B7A]">
                Creator Invite Generator
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#6B5B9A]">
                Type a creator&apos;s name to generate a unique single-use 100% off code (like{' '}
                <strong className="text-[#4A3B7A]">SARAH-FREE</strong>) and their magic link.
                Each code works <strong>once</strong>, only for the <strong>Founders plan</strong>,
                and turns their price from <strong>${FOUNDERS_PRICE_USD} USD</strong> to{' '}
                <strong>$0 USD</strong>. Normal Founders price stays{' '}
                <strong>${FOUNDERS_PRICE_USD} USD</strong> for everyone else.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/founders"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:border-[#B8A9E6]"
              >
                <ExternalLink size={13} />
                View Founders Page
              </Link>
              <button
                type="button"
                onClick={() => void handleLock()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E8D5D8] bg-[#E6E0FF] px-4 text-xs font-bold text-[#4A3B7A] transition hover:opacity-90"
              >
                <Lock size={13} />
                Lock Page
              </button>
            </div>
          </div>

          <form onSubmit={handleGenerateCreator} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={creatorName}
              onChange={(event) => {
                setCreatorName(event.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              placeholder="Creator's name (e.g. Sarah)"
              aria-label="Creator's name"
              className="h-10 flex-1 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-4 text-sm font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63] disabled:opacity-50"
            >
              <Sparkles size={15} className="text-[#B8A9E6]" />
              {creating ? 'Generating...' : 'Generate 100% Off Invite'}
            </button>
          </form>

          {errorMsg && (
            <p className="mt-3 rounded-xl border border-[#E8D5D8] bg-[#E6E0FF] px-3.5 py-2 text-xs font-bold text-[#4A3B7A]">
              {errorMsg}
            </p>
          )}

          {/* Highlighted Latest Generated Creator Invite */}
          {latestInvite && (
            <div className="mt-6 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF]/55 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
                  <Check size={13} className="text-[#B8A9E6]" />
                  Invite Ready for {latestInvite.creatorName}
                </span>
                <span className="text-xs font-bold text-[#6B5B9A]">
                  Single-use · Founders Only · $39 USD → $0 USD
                </span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7E6DB0]">
                    Unique Code
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <code className="font-mono text-base font-bold text-[#4A3B7A]">
                      {latestInvite.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText(latestInvite.code, 'latest-code')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E6E0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    >
                      {copiedKey === 'latest-code' ? <Check size={12} /> : <Copy size={12} />}
                      {copiedKey === 'latest-code' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7E6DB0]">
                    Magic Invite Link
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-[#6B5B9A]">
                      {buildMagicInviteLink(latestInvite.code)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(buildMagicInviteLink(latestInvite.code), 'latest-link')
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#4A3B7A] px-3 text-[11px] font-bold text-[#FFFFFF] hover:bg-[#3A2D63]"
                      >
                        {copiedKey === 'latest-link' ? <Check size={12} /> : <Link2 size={12} />}
                        {copiedKey === 'latest-link' ? 'Copied Link' : 'Copy Magic Link'}
                      </button>
                      <Link
                        href={`/founders?invite=${encodeURIComponent(latestInvite.code)}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#C9BFEF] bg-[#F3F0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:border-[#B8A9E6]"
                      >
                        <ExternalLink size={12} />
                        Test
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Generator 2: Multi-Use 10% / 20% Off Viewer Codes */}
        <section className="mt-7 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_rgba(74,59,122,0.05)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6E0FF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
                <Users size={13} className="text-[#B8A9E6]" />
                Viewer Promo Codes · Multi-Use (Unlimited) · 10% or 20% Off
              </span>
              <h2 className="font-serif-brand mt-3 text-[20px] font-bold leading-snug text-[#4A3B7A]">
                Viewer Discount Code Generator
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#6B5B9A]">
                Generate reusable discount codes for a creator&apos;s audience (like{' '}
                <strong className="text-[#4A3B7A]">SARAH10</strong> for 10% off or{' '}
                <strong className="text-[#4A3B7A]">SARAH20</strong> for 20% off). Viewer codes can
                be used <strong>many times</strong> on the Founders plan — drop the code or magic
                link in their video description.
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerateViewer} className="mt-6 space-y-4">
            {/* Discount Picker */}
            <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Viewer discount percentage">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#7E6DB0]">
                Discount:
              </span>
              {([10, 20] as const).map((pct) => {
                const active = viewerDiscount === pct
                const discountedPrice = pct === 10 ? viewerFinalPrice10 : viewerFinalPrice20
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setViewerDiscount(pct)}
                    aria-pressed={active}
                    className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-bold transition sm:text-sm ${
                      active
                        ? 'border-[#4A3B7A] bg-[#4A3B7A] text-[#FFFFFF]'
                        : 'border-[#C9BFEF] bg-[#F3F0FF] text-[#6B5B9A] hover:border-[#B8A9E6]'
                    }`}
                  >
                    <Percent size={14} />
                    <span>{pct}% Off</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active ? 'bg-white/20 text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#4A3B7A]'
                      }`}
                    >
                      {formatUsd(discountedPrice)} USD
                    </span>
                  </button>
                )
              })}
              <span className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-3 py-1 text-[11px] font-semibold text-[#6B5B9A]">
                <InfinityIcon size={13} className="text-[#B8A9E6]" />
                Unlimited uses
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
              <input
                type="text"
                value={viewerCreatorName}
                onChange={(event) => {
                  setViewerCreatorName(event.target.value)
                  if (viewerErrorMsg) setViewerErrorMsg('')
                }}
                placeholder="Creator's name (e.g. Sarah)"
                aria-label="Creator's name for viewer code"
                className="h-10 rounded-xl border border-[#C9BFEF] bg-[#F3F0FF] px-4 text-sm font-semibold text-[#4A3B7A] outline-none placeholder:text-[#8E80BA] focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
              />
              <input
                type="text"
                value={viewerCustomCode}
                onChange={(event) => setViewerCustomCode(event.target.value.toUpperCase())}
                placeholder={`Optional code (${previewViewerCode})`}
                aria-label="Custom viewer code (optional)"
                className="h-10 rounded-xl border border-[#DDD5F7] bg-[#F3F0FF] px-4 font-mono text-sm font-bold uppercase text-[#4A3B7A] outline-none placeholder:font-sans placeholder:normal-case placeholder:text-[#8E80BA] focus:border-[#B8A9E6] focus:bg-[#FFFFFF]"
              />
              <button
                type="submit"
                disabled={creatingViewer}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4A3B7A] px-5 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#3A2D63] disabled:opacity-50"
              >
                <Users size={15} className="text-[#B8A9E6]" />
                {creatingViewer ? 'Generating...' : `Generate ${viewerDiscount}% Off Code`}
              </button>
            </div>

            <p className="text-xs font-medium text-[#6B5B9A]">
              Preview code:{' '}
              <code className="rounded-md bg-[#E6E0FF] px-2 py-0.5 font-mono font-bold text-[#4A3B7A]">
                {previewViewerCode}
              </code>{' '}
              · ${FOUNDERS_PRICE_USD} USD →{' '}
              <strong className="text-[#4A3B7A]">
                {formatUsd(calculateDiscountedPriceUsd(viewerDiscount, FOUNDERS_PRICE_USD))} USD
              </strong>{' '}
              · Reusable by unlimited viewers
            </p>
          </form>

          {viewerErrorMsg && (
            <p className="mt-3 rounded-xl border border-[#E8D5D8] bg-[#E6E0FF] px-3.5 py-2 text-xs font-bold text-[#4A3B7A]">
              {viewerErrorMsg}
            </p>
          )}

          {/* Highlighted Latest Generated Viewer Code */}
          {latestViewerInvite && (
            <div className="mt-6 rounded-2xl border border-[#B8A9E6] bg-[#E6E0FF]/55 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#4A3B7A]">
                  <Check size={13} className="text-[#B8A9E6]" />
                  Viewer Code Ready for {latestViewerInvite.creatorName}&apos;s Audience
                </span>
                <span className="text-xs font-bold text-[#6B5B9A]">
                  Multi-use (Unlimited) · {latestViewerInvite.discountPercent}% Off · $
                  {FOUNDERS_PRICE_USD} USD → {formatUsd(latestViewerInvite.finalPriceUsd)} USD
                </span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7E6DB0]">
                    Reusable Viewer Code
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <code className="font-mono text-base font-bold text-[#4A3B7A]">
                      {latestViewerInvite.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText(latestViewerInvite.code, 'latest-viewer-code')}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#E6E0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:bg-[#E6E0FF]"
                    >
                      {copiedKey === 'latest-viewer-code' ? <Check size={12} /> : <Copy size={12} />}
                      {copiedKey === 'latest-viewer-code' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7E6DB0]">
                    Viewer Magic Link
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-[#6B5B9A]">
                      {buildMagicInviteLink(latestViewerInvite.code)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(
                            buildMagicInviteLink(latestViewerInvite.code),
                            'latest-viewer-link'
                          )
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#4A3B7A] px-3 text-[11px] font-bold text-[#FFFFFF] hover:bg-[#3A2D63]"
                      >
                        {copiedKey === 'latest-viewer-link' ? (
                          <Check size={12} />
                        ) : (
                          <Link2 size={12} />
                        )}
                        {copiedKey === 'latest-viewer-link' ? 'Copied Link' : 'Copy Magic Link'}
                      </button>
                      <Link
                        href={`/founders?invite=${encodeURIComponent(latestViewerInvite.code)}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#C9BFEF] bg-[#F3F0FF] px-2.5 text-[11px] font-bold text-[#4A3B7A] hover:border-[#B8A9E6]"
                      >
                        <ExternalLink size={12} />
                        Test
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Viewer Discount Codes Tracker Table */}
        <section className="mt-7 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0FF] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Generated Viewer Codes ({viewerInvites.length})
              </h2>
              <span className="rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-xs font-bold text-[#4A3B7A]">
                Multi-use
              </span>
              <span className="rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-2.5 py-0.5 text-xs font-bold text-[#6B5B9A]">
                {totalViewerUses} Total {totalViewerUses === 1 ? 'Use' : 'Uses'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', '10', '20'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setViewerFilter(tab)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    viewerFilter === tab
                      ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                      : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#6B5B9A] hover:text-[#4A3B7A]'
                  }`}
                >
                  {tab === 'all' ? 'All' : `${tab}% Off`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void refreshInvites()}
                className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#6B5B9A] hover:text-[#4A3B7A]"
                title="Refresh code status"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {filteredViewerInvites.length === 0 ? (
            <div className="py-10 text-center">
              <Users className="mx-auto text-[#B8A9E6]" size={30} />
              <p className="mt-3 text-sm font-bold text-[#4A3B7A]">
                {viewerInvites.length === 0
                  ? 'No viewer codes generated yet'
                  : `No ${viewerFilter}% off viewer codes`}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
                Pick 10% or 20% off above and enter a creator&apos;s name (e.g. Sarah) to generate a
                reusable code like SARAH10.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredViewerInvites.map((invite) => {
                const magicLink = buildMagicInviteLink(invite.code)
                const codeCopied = copiedKey === `code-${invite.code}`
                const linkCopied = copiedKey === `link-${invite.code}`
                const usesCount = getInviteUsesCount(invite)

                return (
                  <article
                    key={invite.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#DDD5F7] bg-[#F3F0FF] p-5 transition hover:border-[#B8A9E6] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#4A3B7A]">
                          {invite.creatorName}&apos;s Viewers
                        </span>
                        <code className="rounded-lg bg-[#E6E0FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#4A3B7A]">
                          {invite.code}
                        </code>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#4A3B7A]">
                          {invite.discountPercent}% Off ({formatUsd(invite.finalPriceUsd)} USD)
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5B9A]">
                          <InfinityIcon size={11} />
                          {usesCount} {usesCount === 1 ? 'use' : 'uses'}
                        </span>
                      </div>

                      <p className="truncate font-mono text-[11px] font-medium text-[#6B5B9A]">
                        {magicLink}
                      </p>

                      {invite.usedAt && (
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#6B5B9A]">
                          <span>Last used {new Date(invite.usedAt).toLocaleString()}</span>
                          {invite.usedByEmail && <span>· {invite.usedByEmail}</span>}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void copyText(invite.code, `code-${invite.code}`)}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-3 text-xs font-bold text-[#4A3B7A] hover:border-[#B8A9E6]"
                      >
                        {codeCopied ? <Check size={12} /> : <Copy size={12} />}
                        {codeCopied ? 'Copied' : 'Code'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void copyText(magicLink, `link-${invite.code}`)}
                        className="inline-flex h-10 items-center gap-1 rounded-xl bg-[#4A3B7A] px-3 text-xs font-bold text-[#FFFFFF] hover:bg-[#3A2D63]"
                      >
                        {linkCopied ? <Check size={12} /> : <Link2 size={12} />}
                        {linkCopied ? 'Copied Link' : 'Magic Link'}
                      </button>

                      <Link
                        href={`/founders?invite=${encodeURIComponent(invite.code)}`}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-3 text-xs font-bold text-[#6B5B9A] hover:border-[#B8A9E6]"
                        title="Open viewer magic link"
                      >
                        <ExternalLink size={12} />
                      </Link>

                      <button
                        type="button"
                        onClick={() => void handleDelete(invite)}
                        aria-label={`Delete viewer code ${invite.code}`}
                        title="Delete viewer code"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] text-[#7E6DB0] hover:border-[#B8A9E6] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Creator Invites (100% Off) Tracker Table */}
        <section className="mt-7 rounded-2xl border border-[#DDD5F7] bg-[#FFFFFF] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0FF] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif-brand text-[20px] font-bold text-[#4A3B7A]">
                Generated Creator Invites ({creatorInvites.length})
              </h2>
              <span className="rounded-full border border-[#DDD5F7] bg-[#F3F0FF] px-2.5 py-0.5 text-xs font-bold text-[#4A3B7A]">
                {unusedCreatorCount} Unused
              </span>
              <span className="rounded-full bg-[#E6E0FF] px-2.5 py-0.5 text-xs font-bold text-[#4A3B7A]">
                {usedCreatorCount} Used
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'unused', 'used'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCreatorFilter(tab)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold capitalize transition ${
                    creatorFilter === tab
                      ? 'border-[#B8A9E6] bg-[#E6E0FF] text-[#4A3B7A]'
                      : 'border-[#DDD5F7] bg-[#F3F0FF] text-[#6B5B9A] hover:text-[#4A3B7A]'
                  }`}
                >
                  {tab}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void refreshInvites()}
                className="inline-flex items-center gap-1 rounded-full border border-[#DDD5F7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#6B5B9A] hover:text-[#4A3B7A]"
                title="Refresh invite status"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {filteredCreatorInvites.length === 0 ? (
            <div className="py-10 text-center">
              <Gift className="mx-auto text-[#B8A9E6]" size={30} />
              <p className="mt-3 text-sm font-bold text-[#4A3B7A]">
                {creatorInvites.length === 0
                  ? 'No creator invites generated yet'
                  : `No ${creatorFilter} invites`}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B5B9A]">
                Type a creator&apos;s name above (e.g. Sarah) to generate their unique SARAH-FREE
                code and magic link.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredCreatorInvites.map((invite) => {
                const magicLink = buildMagicInviteLink(invite.code)
                const codeCopied = copiedKey === `code-${invite.code}`
                const linkCopied = copiedKey === `link-${invite.code}`

                return (
                  <article
                    key={invite.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 transition sm:flex-row sm:items-center ${
                      invite.used
                        ? 'border-[#E8D5D8] bg-[#E6E0FF]/40'
                        : 'border-[#DDD5F7] bg-[#F3F0FF] hover:border-[#B8A9E6]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#4A3B7A]">
                          {invite.creatorName}
                        </span>
                        <code className="rounded-lg bg-[#E6E0FF] px-2.5 py-0.5 font-mono text-xs font-bold text-[#4A3B7A]">
                          {invite.code}
                        </code>
                        {invite.used ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E8D5D8] bg-[#E6E0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#4A3B7A]">
                            Used
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#C9BFEF] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-bold text-[#4A3B7A]">
                            Unused
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-[#6B5B9A]">
                          Founders · 100% Off ($0 USD)
                        </span>
                      </div>

                      <p className="truncate font-mono text-[11px] font-medium text-[#6B5B9A]">
                        {magicLink}
                      </p>

                      {invite.used && (
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#4A3B7A]">
                          {invite.founderNumber && (
                            <span className="inline-flex items-center gap-1">
                              <Award size={12} />
                              Founding Writer #{invite.founderNumber}
                            </span>
                          )}
                          {invite.usedByEmail && <span>· {invite.usedByEmail}</span>}
                          {invite.usedAt && (
                            <span>· Redeemed {new Date(invite.usedAt).toLocaleString()}</span>
                          )}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void copyText(invite.code, `code-${invite.code}`)}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-3 text-xs font-bold text-[#4A3B7A] hover:border-[#B8A9E6]"
                      >
                        {codeCopied ? <Check size={12} /> : <Copy size={12} />}
                        {codeCopied ? 'Copied' : 'Code'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void copyText(magicLink, `link-${invite.code}`)}
                        className="inline-flex h-10 items-center gap-1 rounded-xl bg-[#4A3B7A] px-3 text-xs font-bold text-[#FFFFFF] hover:bg-[#3A2D63]"
                      >
                        {linkCopied ? <Check size={12} /> : <Link2 size={12} />}
                        {linkCopied ? 'Copied Link' : 'Magic Link'}
                      </button>

                      <Link
                        href={`/founders?invite=${encodeURIComponent(invite.code)}`}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#C9BFEF] bg-[#FFFFFF] px-3 text-xs font-bold text-[#6B5B9A] hover:border-[#B8A9E6]"
                        title="Open magic link"
                      >
                        <ExternalLink size={12} />
                      </Link>

                      {!invite.used && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(invite)}
                          aria-label={`Delete invite ${invite.code}`}
                          title="Revoke unused code"
                          className="grid h-10 w-10 place-items-center rounded-xl border border-[#DDD5F7] bg-[#FFFFFF] text-[#7E6DB0] hover:border-[#B8A9E6] hover:bg-[#E6E0FF] hover:text-[#4A3B7A]"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
