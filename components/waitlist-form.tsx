"use client"

// Events waitlist form (feature f001).
// Mirrors components/newsletter-form.tsx but:
//   - POSTs to /api/waitlist (its own Klaviyo list + properties) instead of /api/newsletter
//   - adds an optional first-name field
//   - fires the `waitlist_signup` analytics event
//   - carries the hidden `website` honeypot (as booth-capture-form.tsx does)
//   - shows a confirmation tuned for the "tell me where Amy will be" ask
// The on-submit tagging (events-waitlist, etc.) lives server-side in the route
// so the schema has a single source of truth.

import { useState } from "react"
import { trackEvent } from "@/lib/analytics"

type Status = "idle" | "submitting" | "success" | "error"

// button: "primary" (orange) by default; "secondary" (ink ring) where the band is
// itself orange, as on /events, or the orange button disappears into it.
export default function WaitlistForm({
  sourcePage = "at-site:/events",
  button = "primary",
}: { sourcePage?: string; button?: "primary" | "secondary" }) {
  const [email, setEmail] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [website, setWebsite] = useState("") // honeypot
  const [status, setStatus] = useState<Status>("idle")
  const [errorMsg, setErrorMsg] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status === "submitting") return

    const trimmed = email.trim()
    if (!trimmed) {
      setStatus("error")
      setErrorMsg("Please enter your email")
      return
    }
    if (!firstName.trim() || !lastName.trim()) {
      setStatus("error")
      setErrorMsg("Please enter your first and last name")
      return
    }

    setStatus("submitting")
    setErrorMsg("")
    trackEvent("waitlist_signup", { source_page: sourcePage, list: "events-waitlist" })

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          source: sourcePage,
          website,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatus("error")
        setErrorMsg(data?.error ?? "Signup failed, please try again")
        return
      }
      setStatus("success")
      setEmail("")
      setFirstName("")
      setLastName("")
    } catch {
      setStatus("error")
      setErrorMsg("Network error, please try again")
    }
  }

  if (status === "success") {
    return (
      <div
        className="px-5 py-5 rounded-xl text-center"
        style={{
          background: "var(--color-white)",
          color: "var(--color-ink)",
          fontFamily: "var(--font-sans)",
        }}
        role="status"
      >
        <p className="text-[16px] md:text-[18px] font-bold mb-1">You&rsquo;re on the list.</p>
        <p className="text-[13px] md:text-[14px]" style={{ color: "var(--color-ink-soft)" }}>
          We&rsquo;ll let you know where Amy&rsquo;s headed next.
        </p>
      </div>
    )
  }

  return (
    <form className="flex flex-col gap-2.5" onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <input
          type="text"
          required
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          disabled={status === "submitting"}
          autoComplete="given-name"
          className="flex-1 min-w-0 px-4 py-3.5 rounded-xl text-sm md:text-[15px] border-2 outline-none disabled:opacity-60"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-white)",
            color: "var(--color-ink)",
            fontFamily: "var(--font-sans)",
          }}
          placeholder="First name"
          aria-label="First name"
        />
        <input
          type="text"
          required
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          disabled={status === "submitting"}
          autoComplete="family-name"
          className="flex-1 min-w-0 px-4 py-3.5 rounded-xl text-sm md:text-[15px] border-2 outline-none disabled:opacity-60"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-white)",
            color: "var(--color-ink)",
            fontFamily: "var(--font-sans)",
          }}
          placeholder="Last name"
          aria-label="Last name"
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === "submitting"}
          autoComplete="email"
          className="flex-1 min-w-0 px-4 py-3.5 rounded-xl text-sm md:text-[15px] border-2 outline-none disabled:opacity-60"
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-white)",
            color: "var(--color-ink)",
            fontFamily: "var(--font-sans)",
          }}
          placeholder="Your email"
          aria-label="Email address"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`${button === "secondary" ? "cta-secondary" : "cta-primary"} cta--compact whitespace-nowrap`}
        >
          {status === "submitting" ? "Joining..." : "Get on the List"}
        </button>
      </div>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {status === "error" && errorMsg && (
        <p className="text-[12px] md:text-[13px]" style={{ color: "var(--color-ink)" }} role="alert">
          {errorMsg}
        </p>
      )}
    </form>
  )
}
