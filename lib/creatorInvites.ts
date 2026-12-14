export const FOUNDERS_PRICE_USD = 39
export const FOUNDERS_CURRENCY = 'USD' as const
export const INVITE_MAGIC_BASE_URL = 'https://myhavenstory.vercel.app'
export const CREATOR_INVITES_KEY = 'haven-creator-invites'

export type CreatorInvite = {
  id: string
  code: string
  creatorName: string
  plan: 'founders'
  discountPercent: 100
  normalPriceUsd: 39
  finalPriceUsd: 0
  currency: 'USD'
  used: boolean
  createdAt: string
  usedAt?: string
  usedByEmail?: string
  founderNumber?: number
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
    } else {
      // Once marked used on EITHER side, never allow reverting to unused
      const isUsed = prev.used || item.used
      byCode.set(key, {
        ...prev,
        ...item,
        used: isUsed,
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
