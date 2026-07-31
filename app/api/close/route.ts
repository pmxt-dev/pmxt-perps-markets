import { NextRequest, NextResponse } from 'next/server'

// Start a market shutdown. The body carries the creator's signature over the
// close message; the chain API verifies it against market_fees.creator and then
// runs expire -> resolve -> distribute -> close_market with its own authority
// key. Returns a jobId to poll via /api/close-status.
const CHAIN_MARKETS_API = process.env.CHAIN_MARKETS_API ?? 'http://65.109.107.152:8790'

export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 })
  }
  try {
    const res = await fetch(`${CHAIN_MARKETS_API}/close`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      // only enqueues a job — the crank itself runs server-side
      signal: AbortSignal.timeout(30_000),
      cache: 'no-store',
    })
    return NextResponse.json(await res.json(), { status: res.status })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'chain feed unreachable' }, { status: 502 })
  }
}
