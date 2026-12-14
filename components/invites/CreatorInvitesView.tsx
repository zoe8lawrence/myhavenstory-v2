'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BookOpen,
  Check,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Gift,
  KeyRound,
  LayoutGrid,
  Library,
  Link2,
  Lock,
  PenLine,
  RefreshCw,
  Sparkles,
  Store,
  Tag,
  Trash2,
} from 'lucide-react'
import {
  buildMagicInviteLink,
  deleteLocalInvite,
  FOUNDERS_PRICE_USD,
  generateCreatorCode,
  loadLocalInvites,
  mergeInviteLists,
  saveLocalInvites,
  upsertLocalInvite,
  type CreatorInvite,
} from '@/lib/creatorInvites'

type FilterMode = 'all' | 'unused' | 'used'

export function CreatorInvitesView() {
  const [authChecked, setAuthChecked] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  const [creatorName, setCreatorName] = useState('')
  const [invites, setInvites] = useState<CreatorInvite[]>([])
  const [latestInvite, setLatestInvite] = useState<CreatorInvite | null>(null)
  const [filter, setFilter] = useState<FilterMode>('all')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [copiedKey, setCopiedKey] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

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
    setInvites([])
  }

  async function handleGenerate(event: FormEvent) {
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
        body: JSON.stringify({ creatorName: cleanName }),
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
          plan: 'founders',
          discountPercent: 100,
          normalPriceUsd: 39,
          finalPriceUsd: 0,
          currency: 'USD',
          used: false,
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
        plan: 'founders',
        discountPercent: 100,
        normalPriceUsd: 39,
        finalPriceUsd: 0,
        currency: 'USD',
        used: false,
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

  async function handleDelete(invite: CreatorInvite) {
    if (invite.used) return
    if (!window.confirm(`Delete unused invite code ${invite.code} for ${invite.creatorName}?`)) {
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

  const unusedCount = useMemo(() => invites.filter((i) => !i.used).length, [invites])
  const usedCount = useMemo(() => invites.filter((i) => i.used).length, [invites])
  const filteredInvites = useMemo(() => {
    if (filter === 'unused') return invites.filter((i) => !i.used)
    if (filter === 'used') return invites.filter((i) => i.used)
    return invites
  }, [invites, filter])

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fdfbff] p-6 text-[#2a1a4a]">
        <div className="h-44 w-full max-w-md animate-pulse rounded-3xl border border-[#e4dced] bg-white" />
      </div>
    )
  }

  if (!isUnlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fdfbff] px-4 py-12 text-[#2a1a4a]">
        <div className="w-full max-w-md rounded-3xl border-2 border-[#C4B5FD] bg-white p-7 text-center shadow-[0_20px_54px_rgba(124,92,214,0.14)] sm:p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#EDE9FE] text-[#8B5CF6]">
            <Lock size={26} />
          </span>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-[11px] font-extrabold text-[#4C1D95]">
            <KeyRound size={12} />
            Private Admin Area
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a]">
            Creator Invites
          </h1>
          <p className="mt-1.5 text-xs font-semibold leading-5 text-[#6b5f7e]">
            This page is private. Enter your admin password to generate and track 100% off HaVen Founders invite codes.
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
                className="h-12 w-full rounded-2xl border-2 border-[#ded2ed] bg-[#fdfbff] pl-4 pr-11 text-sm font-bold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#8B5CF6] focus:bg-white focus:ring-4 focus:ring-[#DDD6FE]/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8f7fa5] hover:bg-[#EDE9FE] hover:text-[#4C1D95]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {authError && (
              <p className="rounded-xl border border-[#F9A8D4] bg-[#FCE7F3] px-3.5 py-2 text-xs font-extrabold text-[#831843]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#8B5CF6] px-5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition hover:bg-[#7c5cd6] disabled:opacity-50"
            >
              <Lock size={15} />
              {authLoading ? 'Unlocking...' : 'Unlock Creator Invites'}
            </button>
          </form>

          <div className="mt-5 border-t border-[#f0e9f8] pt-4 text-center">
            <Link
              href="/founders"
              className="text-xs font-extrabold text-[#6848c2] hover:underline"
            >
              Looking to join HaVen Founders ($39 USD)? Go to /founders →
            </Link>
          </div>
        </div>
      </div>
    )
  }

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
                CREATOR INVITES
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
            <Link href="/founders" className="nav-tab">
              <Tag size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Founders</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1060px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero / Generator Card */}
        <section className="rounded-3xl border-2 border-[#C4B5FD] bg-white p-6 shadow-[0_14px_40px_rgba(124,92,214,0.1)] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-xs font-extrabold text-[#4C1D95]">
                <Gift size={13} className="text-[#8B5CF6]" />
                Founders 100 · Single-Use 100% Off ($39 USD → $0 USD)
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.04em] text-[#2a1a4a] sm:text-4xl">
                Creator Invite Generator
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm font-semibold text-[#5a5566]">
                Type a creator&apos;s name to generate a unique single-use 100% off code (like{' '}
                <strong className="text-[#4C1D95]">SARAH-FREE</strong>) and their magic link.
                Each code works <strong>once</strong>, only for the <strong>Founders plan</strong>,
                and turns their price from <strong>${FOUNDERS_PRICE_USD} USD</strong> to{' '}
                <strong>$0 USD</strong>. Normal Founders price stays <strong>${FOUNDERS_PRICE_USD} USD</strong> for everyone else.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/founders"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C4B5FD] bg-[#FAF8FF] px-3.5 py-2 text-xs font-extrabold text-[#4C1D95] transition hover:bg-[#EDE9FE]"
              >
                <ExternalLink size={13} />
                View Founders Page
              </Link>
              <button
                type="button"
                onClick={() => void handleLock()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F9A8D4] bg-[#FCE7F3] px-3.5 py-2 text-xs font-extrabold text-[#831843] transition hover:opacity-90"
              >
                <Lock size={13} />
                Lock Page
              </button>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={creatorName}
              onChange={(event) => {
                setCreatorName(event.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              placeholder="Creator's name (e.g. Sarah)"
              aria-label="Creator's name"
              className="h-12 flex-1 rounded-2xl border-2 border-[#ded2ed] bg-[#fdfbff] px-4 text-sm font-bold text-[#2a1a4a] outline-none placeholder:text-[#9b8bad] focus:border-[#8B5CF6] focus:bg-white focus:ring-4 focus:ring-[#DDD6FE]/50"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#8B5CF6] px-6 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(139,92,246,0.28)] transition hover:-translate-y-0.5 hover:bg-[#7c5cd6] disabled:opacity-50"
            >
              <Sparkles size={16} />
              {creating ? 'Generating...' : 'Generate 100% Off Invite'}
            </button>
          </form>

          {errorMsg && (
            <p className="mt-3 rounded-xl border border-[#F9A8D4] bg-[#FCE7F3] px-3.5 py-2 text-xs font-extrabold text-[#831843]">
              {errorMsg}
            </p>
          )}

          {/* Highlighted Latest Generated Invite */}
          {latestInvite && (
            <div className="mt-6 rounded-2xl border-2 border-[#86EFAC] bg-[#DCFCE7]/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#14532D] shadow-sm">
                  <Check size={13} />
                  Invite Ready for {latestInvite.creatorName}
                </span>
                <span className="text-xs font-extrabold text-[#14532D]">
                  Single-use · Founders Only · $39 USD → $0 USD
                </span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
                <div className="rounded-xl border border-[#86EFAC] bg-white p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6b7280]">
                    Unique Code
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <code className="font-mono text-base font-black text-[#2a1a4a]">
                      {latestInvite.code}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText(latestInvite.code, `latest-code`)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EDE9FE] px-2.5 py-1 text-[11px] font-extrabold text-[#4C1D95] hover:bg-[#DDD6FE]"
                    >
                      {copiedKey === 'latest-code' ? <Check size={12} /> : <Copy size={12} />}
                      {copiedKey === 'latest-code' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#86EFAC] bg-white p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6b7280]">
                    Magic Invite Link
                  </p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-bold text-[#4C1D95]">
                      {buildMagicInviteLink(latestInvite.code)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void copyText(buildMagicInviteLink(latestInvite.code), 'latest-link')
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#8B5CF6] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#7c5cd6]"
                      >
                        {copiedKey === 'latest-link' ? <Check size={12} /> : <Link2 size={12} />}
                        {copiedKey === 'latest-link' ? 'Copied Link' : 'Copy Magic Link'}
                      </button>
                      <Link
                        href={`/founders?invite=${encodeURIComponent(latestInvite.code)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C4B5FD] bg-[#FAF8FF] px-2.5 py-1.5 text-[11px] font-extrabold text-[#4C1D95] hover:bg-[#EDE9FE]"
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

        {/* Stats + Invites Tracker Table */}
        <section className="mt-7 rounded-3xl border border-[#e4dced] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e9f8] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#2a1a4a]">
                Generated Creator Invites ({invites.length})
              </h2>
              <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-extrabold text-[#14532D]">
                {unusedCount} Unused
              </span>
              <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-xs font-extrabold text-[#831843]">
                {usedCount} Used
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'unused', 'used'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold capitalize transition ${
                    filter === tab
                      ? 'bg-[#8B5CF6] text-white'
                      : 'bg-[#EDE9FE] text-[#4C1D95] hover:bg-[#DDD6FE]'
                  }`}
                >
                  {tab}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void refreshInvites()}
                className="inline-flex items-center gap-1 rounded-full border border-[#e4dced] bg-white px-3 py-1 text-xs font-bold text-[#6b5f7e] hover:bg-[#FAF8FF]"
                title="Refresh invite status"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>

          {filteredInvites.length === 0 ? (
            <div className="py-12 text-center">
              <Gift className="mx-auto text-[#C4B5FD]" size={32} />
              <p className="mt-3 text-sm font-extrabold text-[#2a1a4a]">
                {invites.length === 0
                  ? 'No creator invites generated yet'
                  : `No ${filter} invites`}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#7b6e91]">
                Type a creator&apos;s name above (e.g. Sarah) to generate their unique SARAH-FREE code and magic link.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredInvites.map((invite) => {
                const magicLink = buildMagicInviteLink(invite.code)
                const codeCopied = copiedKey === `code-${invite.code}`
                const linkCopied = copiedKey === `link-${invite.code}`

                return (
                  <article
                    key={invite.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                      invite.used
                        ? 'border-[#F9A8D4] bg-[#FCE7F3]/35'
                        : 'border-[#e4dced] bg-[#fdfbff] hover:border-[#C4B5FD]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#2a1a4a]">
                          {invite.creatorName}
                        </span>
                        <code className="rounded-lg bg-[#EDE9FE] px-2.5 py-0.5 font-mono text-xs font-black text-[#4C1D95]">
                          {invite.code}
                        </code>
                        {invite.used ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#F9A8D4] bg-[#FCE7F3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#831843]">
                            Used
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                            Unused
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-[#7b6e91]">
                          Founders · 100% Off ($0 USD)
                        </span>
                      </div>

                      <p className="truncate font-mono text-[11px] font-semibold text-[#6b5f7e]">
                        {magicLink}
                      </p>

                      {invite.used && (
                        <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#831843]">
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
                        className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-white px-3 py-1.5 text-xs font-extrabold text-[#4C1D95] hover:bg-[#EDE9FE]"
                      >
                        {codeCopied ? <Check size={12} /> : <Copy size={12} />}
                        {codeCopied ? 'Copied' : 'Code'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void copyText(magicLink, `link-${invite.code}`)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#EDE9FE] px-3 py-1.5 text-xs font-extrabold text-[#4C1D95] hover:bg-[#DDD6FE]"
                      >
                        {linkCopied ? <Check size={12} /> : <Link2 size={12} />}
                        {linkCopied ? 'Copied Link' : 'Magic Link'}
                      </button>

                      <Link
                        href={`/founders?invite=${encodeURIComponent(invite.code)}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#e4dced] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#5a5566] hover:bg-[#FAF8FF]"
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
                          className="rounded-xl border border-[#e4dced] bg-white p-1.5 text-[#8f7fa5] hover:border-[#F9A8D4] hover:bg-[#FCE7F3] hover:text-[#831843]"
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
