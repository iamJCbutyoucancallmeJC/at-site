// POST /api/free-class  { slug, email }  ->  { url }
//
// The signup that opens a FREE class (lib/classes `free`, t2499): the Creative
// Handbook and the Lift Your Creative Spirits guide, moved off Kajabi.
//   1. Subscribes the address to Amy's Klaviyo newsletter list (same call as every
//      other capture form, lib/klaviyo-subscribe), signup_source = the class's
//      source, plus a free_<slug> property with the date so the freebie reads in
//      Klaviyo even for someone already on the list.
//   2. Mints the class link keyed to the address: orderRef = "free-" + the first
//      20 base64url chars of sha256(lowercased email). Same address, same link, so
//      a returning reader signs up again and lands back in. The address itself is
//      not in the link.
//   3. Returns the /classes/<slug>/access URL; the browser follows it and the
//      access route sets the class cookie as for any class.
//
// Klaviyo unconfigured (a preview without the env): fail-open like /api/klaviyo/subscribe,
// logged, and the class still opens. Klaviyo configured and refusing: an error, no
// class, so nobody gets the freebie without the signup.

import { NextResponse } from "next/server"
import { createHash } from "node:crypto"
import { getClass } from "@/lib/classes"
import { mintClassToken, classAccessConfigured } from "@/lib/class-access"
import { klaviyoConfigured, klaviyoSubscribe } from "@/lib/klaviyo-subscribe"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function freeOrderRef(email: string): string {
  const h = createHash("sha256").update(email.trim().toLowerCase()).digest("base64url")
  return `free-${h.slice(0, 20)}`
}

export async function POST(request: Request) {
  try {
    const { slug, email } = (await request.json().catch(() => ({}))) as { slug?: string; email?: string }
    const c = slug ? getClass(slug) : null
    if (!c || !c.free) return NextResponse.json({ error: "Not found." }, { status: 404 })
    const addr = (email ?? "").trim()
    if (!addr || !EMAIL_RE.test(addr) || addr.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
    }
    if (!classAccessConfigured()) {
      console.error("[free-class] CLASS_ACCESS_SECRET missing")
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
    }

    const today = new Date().toISOString().slice(0, 10)
    if (klaviyoConfigured()) {
      const result = await klaviyoSubscribe(addr, c.free.source, undefined, {
        properties: { [`free_${c.slug.replace(/-/g, "_")}`]: today },
      })
      if (!result.ok) {
        console.error("[free-class] klaviyo upstream error", result.status, result.detail)
        return NextResponse.json({ error: "Signup didn't go through. Please try again." }, { status: 502 })
      }
    } else {
      console.log("[free-class] fail-open (klaviyo not configured): ", JSON.stringify({ email: addr, source: c.free.source }))
    }

    const token = await mintClassToken(c.slug, freeOrderRef(addr))
    return NextResponse.json({ url: `/classes/${c.slug}/access?k=${encodeURIComponent(token)}` })
  } catch (err) {
    console.error("[free-class] error", err)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
