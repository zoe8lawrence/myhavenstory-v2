export const FOUNDERS_PRICE_USD = 39
export const FOUNDERS_CURRENCY = 'USD' as const
export const INVITE_MAGIC_BASE_URL = 'https://myhavenstory.vercel.app'
export const CREATOR_INVITES_KEY = 'haven-creator-invites'

export type InviteKind = 'creator' | 'viewer'
export type ViewerDiscountPercent = 10 | 20

export type InviteRedemption = {
  email?: string
  usedAt: string
  founderNumber?: number
}

export type CreatorInvite = {
  id: string
  code: string
  creatorName: string
  kind?: InviteKind
  plan: 'founders'
  discountPercent: number
  normalPriceUsd: 39
  finalPriceUsd: number
  currency: 'USD'
  used: boolean
  maxUses?: number | null
  usesCount?: number
  redemptions?: InviteRedemption[]
  createdAt: string
  usedAt?: string
  usedByEmail?: string
  founderNumber?: number
}

export function isViewerInvite(
  invite: Pick<CreatorInvite, 'kind' | 'discountPercent'>
): boolean {
  return invite.kind === 'viewer' || invite.discountPercent < 100
}

export function getInviteUsesCount(invite: CreatorInvite): number {
  if (typeof invite.usesCount === 'number' && invite.usesCount >= 0) {
    return invite.usesCount
  }
  return invite.used ? 1 : 0
}

export function isInviteExhausted(invite: CreatorInvite): boolean {
  if (isViewerInvite(invite)) {
    if (typeof invite.maxUses === 'number' && invite.maxUses > 0) {
      return getInviteUsesCount(invite) >= invite.maxUses
    }
    return false
  }
  return Boolean(invite.used)
}

export function calculateDiscountedPriceUsd(
  discountPercent: number,
  normalPriceUsd: number = FOUNDERS_PRICE_USD
): number {
  const clamped = Math.max(0, Math.min(100, discountPercent))
  return Math.round(normalPriceUsd * (1 - clamped / 100) * 100) / 100
}

export function formatUsd(amount: number): string {
  if (Number.isInteger(amount)) {
    return `$${amount}`
  }
  return `$${amount.toFixed(2)}`
}

export function normalizeInviteCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function generateCreatorCode(creatorName: string, existingCodes: string[]): string {
  const taken = new Set(existingCodes.map((c) => normalizeInviteCode(c)))
  const firstWord = creatorName
    .trim()
    .split(/\s+/)[0]
    ?.replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 14)

  const prefix = firstWord && firstWord.length >= 2 ? firstWord : 'CREATOR'
  const baseCode = `${prefix}-FREE`
  if (!taken.has(baseCode)) return baseCode

  let suffix = 2
  while (taken.has(`${prefix}-FREE-${suffix}`)) {
    suffix += 1
  }
  return `${prefix}-FREE-${suffix}`
}

export function generateViewerCode(
  creatorName: string,
  discountPercent: ViewerDiscountPercent,
  existingCodes: string[],
  customCode?: string
): string {
  const taken = new Set(existingCodes.map((c) => normalizeInviteCode(c)))
  const cleanedCustom = customCode ? normalizeInviteCode(customCode).slice(0, 24) : ''

  let baseCode = cleanedCustom
  if (!baseCode) {
    const firstWord = creatorName
      .trim()
      .split(/\s+/)[0]
      ?.replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 14)

    const prefix = firstWord && firstWord.length >= 2 ? firstWord : 'VIEWER'
    baseCode = `${prefix}${discountPercent}`
  }

  if (!taken.has(baseCode)) return baseCode

  let suffix = 2
  while (taken.has(`${baseCode}-${suffix}`)) {
    suffix += 1
  }
  return `${baseCode}-${suffix}`
}

export function buildMagicInviteLink(code: string): string {
  const normalized = normalizeInviteCode(code)
  return `${INVITE_MAGIC_BASE_URL}/founders?invite=${encodeURIComponent(normalized)}`
}

export function loadLocalInvites(): CreatorInvite[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(CREATOR_INVITES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CreatorInvite =>
        Boolean(item && typeof item.code === 'string' && item.code.trim().length > 0)
    )
  } catch {
    return []
  }
}

export function saveLocalInvites(invites: CreatorInvite[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CREATOR_INVITES_KEY, JSON.stringify(invites))
    window.dispatchEvent(new Event('haven-invites-change'))
  } catch {
    // ignore storage quota errors
  }
}

export function upsertLocalInvite(invite: CreatorInvite): CreatorInvite[] {
  const existing = loadLocalInvites()
  const idx = existing.findIndex(
    (item) => normalizeInviteCode(item.code) === normalizeInviteCode(invite.code)
  )
  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? invite : item))
      : [invite, ...existing]
  saveLocalInvites(next)
  return next
}

export function deleteLocalInvite(code: string): CreatorInvite[] {
  const target = normalizeInviteCode(code)
  const next = loadLocalInvites().filter((item) => normalizeInviteCode(item.code) !== target)
  saveLocalInvites(next)
  return next
}

function mergeRedemptions(
  a?: InviteRedemption[],
  b?: InviteRedemption[]
): InviteRedemption[] | undefined {
  const combined = [...(a ?? []), ...(b ?? [])]
  if (combined.length === 0) return undefined
  const seen = new Set<string>()
  const unique: InviteRedemption[] = []
  for (const r of combined) {
    const key = `${r.usedAt}|${r.email ?? ''}|${r.founderNumber ?? ''}`
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(r)
    }
  }
  return unique.sort((x, y) => new Date(y.usedAt).getTime() - new Date(x.usedAt).getTime())
}

export function mergeInviteLists(
  serverInvites: CreatorInvite[],
  localInvites: CreatorInvite[]
): CreatorInvite[] {
  const byCode = new Map<string, CreatorInvite>()
  for (const item of localInvites) {
    byCode.set(normalizeInviteCode(item.code), item)
  }
  for (const item of serverInvites) {
    const key = normalizeInviteCode(item.code)
    const prev = byCode.get(key)
    if (!prev) {
      byCode.set(key, item)
    } else if (isViewerInvite(prev) || isViewerInvite(item)) {
      const mergedRedemptions = mergeRedemptions(prev.redemptions, item.redemptions)
      const usesCount = Math.max(
        getInviteUsesCount(prev),
        getInviteUsesCount(item),
        mergedRedemptions?.length ?? 0
      )
      byCode.set(key, {
        ...prev,
        ...item,
        kind: 'viewer',
        used: false,
        maxUses: item.maxUses ?? prev.maxUses ?? null,
        usesCount,
        redemptions: mergedRedemptions,
        usedAt: item.usedAt ?? prev.usedAt,
        usedByEmail: item.usedByEmail ?? prev.usedByEmail,
        founderNumber: item.founderNumber ?? prev.founderNumber,
      })
    } else {
      // Once marked used on EITHER side, never allow reverting to unused
      const isUsed = prev.used || item.used
      byCode.set(key, {
        ...prev,
        ...item,
        kind: 'creator',
        used: isUsed,
        usesCount: isUsed ? 1 : 0,
        usedAt: item.usedAt ?? prev.usedAt,
        usedByEmail: item.usedByEmail ?? prev.usedByEmail,
        founderNumber: item.founderNumber ?? prev.founderNumber,
      })
    }
  }
  return Array.from(byCode.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}
