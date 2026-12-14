import { NextRequest, NextResponse } from 'next/server'
import { isInviteExhausted, type ViewerDiscountPercent } from '@/lib/creatorInvites'
import { isInvitesAdminRequest } from '@/lib/invitesAdminAuth'
import {
  serverCreateInvite,
  serverCreateViewerInvite,
  serverDeleteInvite,
  serverFindInvite,
  serverListInvites,
} from '@/lib/serverInviteStore'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')

  // Single-code lookup is PUBLIC so /founders?invite=CODE can validate creator & viewer links
  if (code) {
    const invite = serverFindInvite(code)
    if (!invite) {
      return NextResponse.json(
        { valid: false, reason: 'not_found', invite: null },
        { status: 200 }
      )
    }
    if (isInviteExhausted(invite)) {
      return NextResponse.json(
        { valid: false, reason: 'used', invite },
        { status: 200 }
      )
    }
    return NextResponse.json(
      { valid: true, reason: 'ok', invite },
      { status: 200 }
    )
  }

  // Listing all generated invites is PRIVATE (Admin password required)
  if (!isInvitesAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Admin password required.' },
      { status: 401 }
    )
  }

  return NextResponse.json({ invites: serverListInvites() }, { status: 200 })
}

export async function POST(request: NextRequest) {
  if (!isInvitesAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Admin password required.' },
      { status: 401 }
    )
  }

  try {
    const body = (await request.json()) as {
      creatorName?: string
      kind?: 'creator' | 'viewer'
      discountPercent?: number
      customCode?: string
    }
    const creatorName = (body?.creatorName ?? '').trim()
    if (!creatorName) {
      return NextResponse.json(
        { error: 'Please enter a creator name.' },
        { status: 400 }
      )
    }

    const isViewer =
      body?.kind === 'viewer' ||
      body?.discountPercent === 10 ||
      body?.discountPercent === 20

    if (isViewer) {
      const pct = body?.discountPercent === 20 ? 20 : 10
      const discountPercent: ViewerDiscountPercent = pct
      const invite = serverCreateViewerInvite(
        creatorName,
        discountPercent,
        typeof body?.customCode === 'string' ? body.customCode : undefined
      )
      return NextResponse.json({ invite }, { status: 201 })
    }

    const invite = serverCreateInvite(creatorName)
    return NextResponse.json({ invite }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!isInvitesAdminRequest(request)) {
    return NextResponse.json(
      { error: 'Admin password required.' },
      { status: 401 }
    )
  }

  const code = request.nextUrl.searchParams.get('code') ?? ''
  if (!code) {
    return NextResponse.json({ error: 'Missing code.' }, { status: 400 })
  }
  const deleted = serverDeleteInvite(code)
  if (!deleted) {
    return NextResponse.json(
      { error: 'Invite not found or already used.' },
      { status: 404 }
    )
  }
  return NextResponse.json({ deleted: true }, { status: 200 })
}
