import crypto from 'crypto'
import type { NextRequest } from 'next/server'

export const INVITES_ADMIN_COOKIE = 'haven_invites_admin'

// Configured via HAVEN_INVITES_ADMIN_PASSWORD env var on Vercel (fallback for local dev)
const DEFAULT_ADMIN_PASSWORD = 'HaVen-Founders-2026!'

export function getAdminPassword(): string {
  const envPass = process.env.HAVEN_INVITES_ADMIN_PASSWORD?.trim()
  return envPass && envPass.length > 0 ? envPass : DEFAULT_ADMIN_PASSWORD
}

function getSigningToken(): string {
  const secret = getAdminPassword()
  return crypto
    .createHmac('sha256', secret)
    .update('haven-invites-admin-session-v1')
    .digest('hex')
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword()
  const a = Buffer.from(candidate, 'utf-8')
  const b = Buffer.from(expected, 'utf-8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function createAdminCookieValue(): string {
  return getSigningToken()
}

export function isInvitesAdminRequest(request: NextRequest): boolean {
  const cookieVal = request.cookies.get(INVITES_ADMIN_COOKIE)?.value
  if (!cookieVal) return false
  const expected = getSigningToken()
  const a = Buffer.from(cookieVal, 'utf-8')
  const b = Buffer.from(expected, 'utf-8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}
