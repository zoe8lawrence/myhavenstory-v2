import { NextRequest, NextResponse } from 'next/server'
import {
  INVITES_ADMIN_COOKIE,
  createAdminCookieValue,
  isInvitesAdminRequest,
  verifyAdminPassword,
} from '@/lib/invitesAdminAuth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { authenticated: isInvitesAdminRequest(request) },
    { status: 200 }
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { password?: string }
    const password = typeof body?.password === 'string' ? body.password : ''
    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { authenticated: false, error: 'Incorrect admin password. Please try again.' },
        { status: 401 }
      )
    }

    const response = NextResponse.json({ authenticated: true }, { status: 200 })
    response.cookies.set(INVITES_ADMIN_COOKIE, createAdminCookieValue(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })
    return response
  } catch {
    return NextResponse.json(
      { authenticated: false, error: 'Invalid request.' },
      { status: 400 }
    )
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false }, { status: 200 })
  response.cookies.set(INVITES_ADMIN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
