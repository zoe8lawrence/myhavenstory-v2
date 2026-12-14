import { NextRequest, NextResponse } from 'next/server'
import { serverRedeemInvite } from '@/lib/serverInviteStore'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      code?: string
      email?: string
      founderNumber?: number
    }
    const result = serverRedeemInvite(body?.code ?? '', body?.email, body?.founderNumber)
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? 'Could not redeem code.', invite: result.invite ?? null },
        { status: result.status }
      )
    }
    return NextResponse.json({ ok: true, invite: result.invite }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
}
