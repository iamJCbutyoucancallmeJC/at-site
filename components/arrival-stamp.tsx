"use client"

// Reads how this page load arrived (UTM tags, click ids, the referrer) and hands it to /api/arrival, which keeps it in first-party
// cookies. Every checkout route then stamps it on the cart (lib/arrival.ts), so
// the order carries its own source. Renders nothing.

import { useEffect } from "react"

const DONE_KEY = "at_arrival_done"
const INTERNAL = /(^|\.)amytangerine\.com$|(^|\.)myshopify\.com$|(^|\.)shopify\.com$|(^|\.)shop\.app$|^localhost$|\.vercel\.app$/
const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave|yandex|baidu)\./

function readArrival(): { source: string; medium: string; campaign: string } {
  const p = new URLSearchParams(window.location.search)
  const utm = p.get("utm_source")
  if (utm) return { source: utm, medium: p.get("utm_medium") || "(none)", campaign: p.get("utm_campaign") || "" }
  if (p.has("_kx")) return { source: "klaviyo", medium: "email", campaign: "" }
  if (p.has("gclid")) return { source: "google", medium: "cpc", campaign: "" }
  let host = ""
  try {
    host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""
  } catch {}
  if (host && !INTERNAL.test(host)) {
    return { source: host, medium: SEARCH.test(host) ? "organic" : "referral", campaign: "" }
  }
  // In-app browsers often strip the referrer; the click id is what is left.
  if (p.has("fbclid")) return { source: "meta", medium: "click-id", campaign: "" }
  return { source: "(direct)", medium: "(none)", campaign: "" }
}

export function ArrivalStamp() {
  useEffect(() => {
    try {
      const arrival = readArrival()
      const hasFirst = document.cookie.split("; ").some((c) => c.startsWith("at_first="))
      // A direct visit by someone we already know adds nothing: skip the request.
      if (arrival.source === "(direct)" && hasFirst) return
      // The same arrival seen again in this tab (a reload of a tagged URL) is sent once.
      const signature = [arrival.source, arrival.medium, arrival.campaign].join("|")
      if (sessionStorage.getItem(DONE_KEY) === signature) return
      sessionStorage.setItem(DONE_KEY, signature)
      fetch("/api/arrival", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...arrival, landing: window.location.pathname }),
        keepalive: true,
      }).catch(() => {})
    } catch {}
  }, [])
  return null
}
