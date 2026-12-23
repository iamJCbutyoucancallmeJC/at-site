// POST /api/waitlist
// The /events and /japan waitlist forms (WaitlistForm). Signups go to the
// Klaviyo list named by KLAVIYO_WAITLIST_LIST_ID ("AT Events Waitlist (events
// + Japan)"), with consent and four profile properties. Properties, not list
// membership, carry the meaning:
//   signup_source               = "events-waitlist"  (set by klaviyoSubscribe)
//   signup_surface              = the page the form sat on (at-site:/events, at-site:/japan)
//   interest_future_events      = true  "wants to know where Amy is"
//   interest_future_craft_tours = true  "would join a trip" (Tokyo etc.)
//
// Env: NEXT_PUBLIC_KLAVIYO_COMPANY_ID + KLAVIYO_WAITLIST_LIST_ID.
// If either is missing the route logs the signup and returns 200 {queued: true}
// (deliberate fail-open: Vercel function logs preserve the address).
//
// Bots (2026-12-22): a filled `website` honeypot, or a signup lib/bot-check.ts
// flags, gets the normal success response and goes nowhere. The drop is logged
// with its reason and the address, so a real person caught by it can be added.

import { NextResponse } from "next/server"
import { botReason } from "@/lib/bot-check"
import { klaviyoSubscribe } from "@/lib/klaviyo-subscribe"

const WAITLIST_LIST_ID = process.env.KLAVIYO_WAITLIST_LIST_ID
const SIGNUP_SOURCE = "events-waitlist"

function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254
}

export async function POST(request: Request) {
  let email: string
  let firstName: string
  let lastName: string
  let surface: string
  let honeypot: boolean
  try {
    const body = (await request.json()) as {
      email?: string
      firstName?: string
      lastName?: string
      name?: string // legacy single-field callers
      source?: string
      website?: string // honeypot
    }
    email = (body.email ?? "").trim().toLowerCase()
    firstName = (body.firstName ?? "").trim().slice(0, 60)
    lastName = (body.lastName ?? "").trim().slice(0, 60)
    if (!firstName && !lastName && body.name) {
      const [first, ...rest] = body.name.trim().slice(0, 120).split(/\s+/)
      firstName = first ?? ""
      lastName = rest.join(" ").slice(0, 60)
    }
    surface = (body.source ?? "at-site:/events").slice(0, 64)
    honeypot = Boolean(body.website)
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email" }, { status: 400 })
  }

  const bot = honeypot ? "honeypot" : botReason({ email, firstName, lastName })
  if (bot) {
    console.log(
      `[waitlist] dropped as bot (${bot}): email=${email} first=${firstName || "-"} last=${lastName || "-"} surface=${surface}`
    )
    return NextResponse.json({ ok: true })
  }

  if (!WAITLIST_LIST_ID || !process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID) {
    console.log(
      `[waitlist] queued (Klaviyo waitlist not configured): email=${email} first=${firstName || "-"} last=${lastName || "-"} surface=${surface}`
    )
    return NextResponse.json({ ok: true, queued: true })
  }

  const result = await klaviyoSubscribe(email, SIGNUP_SOURCE, WAITLIST_LIST_ID, {
    firstName,
    lastName,
    properties: {
      signup_surface: surface,
      interest_future_events: true,
      interest_future_craft_tours: true,
    },
  })
  if (!result.ok) {
    console.error("[waitlist] klaviyo upstream error", result.status, result.detail)
    return NextResponse.json({ error: "Signup failed, please try again later" }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
