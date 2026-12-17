"use client"

// The one email field that opens a free class (t2499; lib/classes `free`).
// Posts to /api/free-class, then follows the class link it returns. Counted in
// GA4 as newsletter_signup with source_page = the class's Klaviyo source, like
// every other capture form on the site.

import { useState } from "react"
import { trackEvent } from "@/lib/analytics"

export default function FreeClassSignup({ slug, source, button }: { slug: string; source: string; button: string }) {
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    const trimmed = email.trim()
    if (!trimmed) {
      setError("Please enter your email")
      return
    }
    setBusy(true)
    setError("")
    trackEvent("newsletter_signup", { source_page: source })
    try {
      const res = await fetch("/api/free-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, email: trimmed }),
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        setError(data.error ?? "Signup failed, please try again")
        setBusy(false)
        return
      }
      window.location.assign(data.url)
    } catch {
      setError("Network error, please try again")
      setBusy(false)
    }
  }

  return (
    <form className="flex flex-col gap-2" onSubmit={submit}>
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={busy}
          className="flex-1 min-w-0 px-3.5 md:px-4 py-3 md:py-3.5 rounded-lg md:rounded-[10px] text-sm md:text-[15px] border-2 outline-none disabled:opacity-60"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-white)",
            color: "var(--color-ink)",
            fontFamily: "var(--font-sans)",
          }}
          placeholder="Your email"
          aria-label="Email address"
        />
        <button type="submit" disabled={busy} className="cta-primary cta--compact">
          {busy ? "Opening..." : button}
        </button>
      </div>
      {error ? (
        <p className="text-[12px] md:text-[13px]" style={{ color: "var(--color-ink)" }} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
