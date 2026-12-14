import fs from 'fs'
import os from 'os'
import path from 'path'
import {
  generateCreatorCode,
  normalizeInviteCode,
  type CreatorInvite,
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
    plan: 'founders',
    discountPercent: 100,
    normalPriceUsd: 39,
    finalPriceUsd: 0,
    currency: 'USD',
    used: false,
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
  if (!found || found.used) return false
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
  if (found.used) {
    return {
      ok: false,
      status: 409,
      error: 'This invite code has already been used.',
      invite: found,
    }
  }

  const usedCount = existing.filter((i) => i.used).length
  const assignedNumber =
    typeof founderNumber === 'number' && founderNumber > 0 ? founderNumber : usedCount + 1

  const redeemed: CreatorInvite = {
    ...found,
    used: true,
    usedAt: new Date().toISOString(),
    usedByEmail: email?.trim().toLowerCase() || undefined,
    founderNumber: assignedNumber,
  }
  const updated = existing.map((item, i) => (i === idx ? redeemed : item))
  writeInvitesToDisk(updated)
  return { ok: true, status: 200, invite: redeemed }
}
