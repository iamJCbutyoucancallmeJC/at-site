// POST /api/arrival  { source, medium, campaign, landing }
//
// Records where this visitor came from in two first-party cookies (lib/arrival.ts).
// Called once per browser session by components/arrival-stamp.tsx. at_first is
// written only when absent; at_last is overwritten by any arrival from outside
// and left alone by a direct visit. No personal data is accepted or stored.

import { NextRequest, NextResponse } from "next/server"
import { ARRIVAL_FIRST, ARRIVAL_LAST, ARRIVAL_MAX_AGE, encodeArrival, normalizeArrival } from "@/lib/arrival"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const arrival = normalizeArrival(body)
  const res = NextResponse.json({ ok: true })
  if (!arrival) return res
  const opts = { path: "/", maxAge: ARRIVAL_MAX_AGE, sameSite: "lax" as const, secure: true }
  if (!request.cookies.get(ARRIVAL_FIRST)?.value) {
    res.cookies.set(ARRIVAL_FIRST, encodeArrival(arrival), opts)
  }
  if (arrival.source !== "(direct)") {
    res.cookies.set(ARRIVAL_LAST, encodeArrival(arrival), opts)
  }
  return res
}
