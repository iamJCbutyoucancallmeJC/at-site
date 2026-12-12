// lib/arrival.ts
// Where a visitor first came from, kept in two first-party cookies and stamped on
// every cart so the ORDER carries its own source (vault plan: AT attribution and
// customer intelligence, M0).
//
// Why: GA4 loses the session at the handoff to Shopify's hosted checkout, and
// Shopify's own purchase pixel does not fire for many buyers outside the US. An
// order then reads "direct" or nothing. Cart attributes ride through every
// checkout path onto the order's note_attributes (the same road `_ga_client_id`
// already takes), so the source arrives with the order whatever the pixels do.
//
//   at_first  set once, kept 400 days: the first arrival we ever saw
//   at_last   overwritten by each later arrival from outside (never by "direct")
//
// Cookie value: source|medium|campaign|landing-path|YYYY-MM-DD, URI-encoded.
// The landing is the path only: query strings can carry personal tokens (_kx).
// Both cookies are set by /api/arrival (a server Set-Cookie outlives Safari's
// 7-day cap on script-written cookies).

import { cookies } from "next/headers"

export const ARRIVAL_FIRST = "at_first"
export const ARRIVAL_LAST = "at_last"
export const ARRIVAL_MAX_AGE = 60 * 60 * 24 * 400

export type Arrival = { source: string; medium: string; campaign: string; landing: string; date: string }

function clean(v: unknown, max: number): string {
  return String(v ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9._\-/() ]/g, "")
    .trim()
    .slice(0, max)
}

// Build an Arrival from untrusted input (the /api/arrival body). null when there
// is no source to record.
export function normalizeArrival(input: Partial<Record<keyof Arrival, unknown>>): Arrival | null {
  const source = clean(input.source, 60)
  if (!source) return null
  const landing = clean(String(input.landing ?? "").split("?")[0].split("#")[0], 120)
  return {
    source,
    medium: clean(input.medium, 40) || "(none)",
    campaign: clean(input.campaign, 80),
    landing: landing.startsWith("/") ? landing : "/",
    date: new Date().toISOString().slice(0, 10),
  }
}

export function encodeArrival(a: Arrival): string {
  return encodeURIComponent([a.source, a.medium, a.campaign, a.landing, a.date].join("|"))
}

export function decodeArrival(raw: string | undefined): Arrival | null {
  if (!raw) return null
  let parts: string[]
  try {
    parts = decodeURIComponent(raw).split("|")
  } catch {
    return null
  }
  if (parts.length !== 5) return null
  const a = normalizeArrival({ source: parts[0], medium: parts[1], campaign: parts[2], landing: parts[3] })
  if (!a) return null
  return { ...a, date: /^\d{4}-\d{2}-\d{2}$/.test(parts[4]) ? parts[4] : a.date }
}

function label(a: Arrival): string {
  return [a.source, a.medium, a.campaign].filter(Boolean).join(" / ")
}

// The cart attributes for the current request's visitor. Empty when no cookie is
// present or when called outside a request; never throws, so a checkout can never
// fail on attribution.
export async function arrivalAttributes(): Promise<{ key: string; value: string }[]> {
  try {
    const jar = await cookies()
    const first = decodeArrival(jar.get(ARRIVAL_FIRST)?.value)
    const last = decodeArrival(jar.get(ARRIVAL_LAST)?.value)
    const out: { key: string; value: string }[] = []
    if (first) {
      out.push({ key: "_at_first", value: label(first) })
      out.push({ key: "_at_first_landing", value: first.landing })
      out.push({ key: "_at_first_date", value: first.date })
    }
    if (last) {
      out.push({ key: "_at_last", value: label(last) })
      out.push({ key: "_at_last_date", value: last.date })
    }
    return out
  } catch {
    return []
  }
}
