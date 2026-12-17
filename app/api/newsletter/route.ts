// POST /api/newsletter
// The homepage newsletter form (components/newsletter-form.tsx, sourcePage
// "homepage"; also the /v/events variant).
//
// Signups go to KLAVIYO, the system of record (t1092, 2026-09-06). The old
// fallback post to a legacy opt-in form was removed 2026-12-16 (t2491).
//
// Env: NEXT_PUBLIC_KLAVIYO_COMPANY_ID + KLAVIYO_NEWSLETTER_LIST_ID.
//
// Behavior when Klaviyo is not configured: 200 {queued: true} + console log
// (deliberate fail-open; Vercel function logs preserve the email).

import { NextResponse } from "next/server"
import { klaviyoConfigured, klaviyoSubscribe } from "@/lib/klaviyo-subscribe"

// Minimal email validation.
function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254
}

export async function POST(request: Request) {
  let email: string
  let source: string
  try {
    const body = await request.json() as { email?: string; source?: string }
    email = (body.email ?? "").trim().toLowerCase()
    source = (body.source ?? "unknown").slice(0, 64)
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email" }, { status: 400 })
  }

  if (klaviyoConfigured()) {
    const result = await klaviyoSubscribe(email, source)
    if (!result.ok) {
      console.error("[newsletter] klaviyo upstream error", result.status, result.detail)
      return NextResponse.json({ error: "Signup didn't go through. Please try again." }, { status: 502 })
    }
    return NextResponse.json({ ok: true, subscribed: true })
  }

  console.log(`[newsletter] queued (Klaviyo not configured): email=${email} source=${source}`)
  return NextResponse.json({ ok: true, queued: true })
}
