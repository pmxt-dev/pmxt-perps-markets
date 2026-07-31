import { NextRequest, NextResponse } from 'next/server'

// Progress of a running close job (state + step log), polled by the card.
const CHAIN_MARKETS_API = process.env.CHAIN_MARKETS_API ?? 'http://65.109.107.152:8790'

export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get('jobId')?.trim()
  if (!jobId) return NextResponse.json({ error: 'jobId required' }, { status: 400 })
  try {
    const res = await fetch(`${CHAIN_MARKETS_API}/close-status?jobId=${encodeURIComponent(jobId)}`, {
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    })
    return NextResponse.json(await res.json(), { status: res.status })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'chain feed unreachable' }, { status: 502 })
  }
}
