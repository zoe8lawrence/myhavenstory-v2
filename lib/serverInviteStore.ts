import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  calculateDiscountedPriceUsd,
  FOUNDERS_PRICE_USD,
  generateCreatorCode,
  generateViewerCode,
  getInviteUsesCount,
  isInviteExhausted,
  isViewerInvite,
  normalizeInviteCode,
  type CreatorInvite,
  type ViewerDiscountPercent,
} from '@/lib/creatorInvites'

const STORE_FILE = path.join(os.tmpdir(), 'haven-creator-invites-store.json')

// In-memory cache backed by tmp JSON file so warm serverless instances and local dev persist cleanly
declare global {
  // eslint-disable-next-line no-var
  var __havenCreatorInvites: CreatorInvite[] | undefined
}

function readInvitesFromDisk(): CreatorInvite[] {
  if (Array.isArray(globalThis.__havenCreatorInvites)) {
    return globalThis.__havenCreatorInvites
  }
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        globalThis.__havenCreatorInvites = parsed as CreatorInvite[]
        return globalThis.__havenCreatorInvites
      }
    }
  } catch {
    // fallback to empty store
  }
  globalThis.__havenCreatorInvites = []
  return globalThis.__havenCreatorInvites
}

function writeInvitesToDisk(invites: CreatorInvite[]): void {
  globalThis.__havenCreatorInvites = invites
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(invites, null, 2), 'utf-8')
  } catch {
    // ignore read-only fs errors; in-memory store stays updated
  }
}

export function serverListInvites(): CreatorInvite[] {
  return [...readInvitesFromDisk()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function serverFindInvite(rawCode: string): CreatorInvite | undefined {
  const target = normalizeInviteCode(rawCode)
  if (!target) return undefined
  return readInvitesFromDisk().find((item) => normalizeInviteCode(item.code) === target)
}

export function serverCreateInvite(creatorName: string): CreatorInvite {
  const cleanName = creatorName.trim() || 'Creator'
  const existing = readInvitesFromDisk()
  const code = generateCreatorCode(
    cleanName,
    existing.map((i) => i.code)
  )
  const created: CreatorInvite = {
    id: `inv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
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
  writeInvitesToDisk([created, ...existing])
  return created
}

export function serverCreateViewerInvite(
  creatorName: string,
  discountPercent: ViewerDiscountPercent,
  customCode?: string
): CreatorInvite {
  const cleanName = creatorName.trim() || 'Creator'
  const existing = readInvitesFromDisk()
  const code = generateViewerCode(
    cleanName,
    discountPercent,
    existing.map((i) => i.code),
    customCode
  )
  const created: CreatorInvite = {
    id: `vwr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    code,
    creatorName: cleanName,
    kind: 'viewer',
    plan: 'founders',
    discountPercent,
    normalPriceUsd: FOUNDERS_PRICE_USD,
    finalPriceUsd: calculateDiscountedPriceUsd(discountPercent, FOUNDERS_PRICE_USD),
    currency: 'USD',
    used: false,
    maxUses: null,
    usesCount: 0,
    redemptions: [],
    createdAt: new Date().toISOString(),
  }
  writeInvitesToDisk([created, ...existing])
  return created
}

export function serverDeleteInvite(rawCode: string): boolean {
  const target = normalizeInviteCode(rawCode)
  if (!target) return false
  const existing = readInvitesFromDisk()
  const found = existing.find((item) => normalizeInviteCode(item.code) === target)
  if (!found) return false
  // Allow revoking any viewer code, or unused single-use creator codes
  if (!isViewerInvite(found) && found.used) return false
  writeInvitesToDisk(existing.filter((item) => normalizeInviteCode(item.code) !== target))
  return true
}

export function serverRedeemInvite(
  rawCode: string,
  email?: string,
  founderNumber?: number
): {
  ok: boolean
  status: number
  error?: string
  invite?: CreatorInvite
} {
  const target = normalizeInviteCode(rawCode)
  if (!target) {
    return { ok: false, status: 400, error: 'Please enter a valid invite code.' }
  }
  const existing = readInvitesFromDisk()
  const idx = existing.findIndex((item) => normalizeInviteCode(item.code) === target)
  if (idx < 0) {
    return { ok: false, status: 404, error: 'Invalid invite code.' }
  }
  const found = existing[idx]
  if (found.plan !== 'founders') {
    return {
      ok: false,
      status: 400,
      error: 'This code is only valid for the HaVen Founders plan.',
      invite: found,
    }
  }
  if (isInviteExhausted(found)) {
    return {
      ok: false,
      status: 409,
      error: 'This invite code has already been used.',
      invite: found,
    }
  }

  const nowIso = new Date().toISOString()
  const cleanEmail = email?.trim().toLowerCase() || undefined
  const usedCount = existing.filter((i) => !isViewerInvite(i) && i.used).length
  const assignedNumber =
    typeof founderNumber === 'number' && founderNumber > 0 ? founderNumber : usedCount + 1

  if (isViewerInvite(found)) {
    const nextUsesCount = getInviteUsesCount(found) + 1
    const nextRedemptions = [
      {
        email: cleanEmail,
        usedAt: nowIso,
        founderNumber: assignedNumber,
      },
      ...(found.redemptions ?? []),
    ]
    const redeemed: CreatorInvite = {
      ...found,
      kind: 'viewer',
      used: false,
      maxUses: found.maxUses ?? null,
      usesCount: nextUsesCount,
      redemptions: nextRedemptions,
      usedAt: nowIso,
      usedByEmail: cleanEmail ?? found.usedByEmail,
      founderNumber: assignedNumber,
    }
    const updated = existing.map((item, i) => (i === idx ? redeemed : item))
    writeInvitesToDisk(updated)
    return { ok: true, status: 200, invite: redeemed }
  }

  const redeemed: CreatorInvite = {
    ...found,
    kind: 'creator',
    used: true,
    usesCount: 1,
    usedAt: nowIso,
    usedByEmail: cleanEmail,
    founderNumber: assignedNumber,
  }
  const updated = existing.map((item, i) => (i === idx ? redeemed : item))
  writeInvitesToDisk(updated)
  return { ok: true, status: 200, invite: redeemed }
}
