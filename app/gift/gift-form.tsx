"use client"

import { useMemo, useState, type FormEvent } from "react"
import { trackAdEvent, readAdClickIds } from "@/lib/analytics"
import { GIFT_HELP_COPY, GIFT_JANUARY_LAST_SEND, GIFT_PRICE, GIFT_SEND_MAX_DAYS, addDays, giftNeedsHelp, pacificToday } from "@/lib/gift"

export default function GiftForm({ available, closed }: { available: boolean; closed: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [send, setSend] = useState<"now" | "date">("now")
  const [start, setStart] = useState<"next" | "january">("next")
  const [livesIn, setLivesIn] = useState<"" | "us" | "abroad">("")
  const [alreadyMember, setAlreadyMember] = useState<"" | "no" | "yes">("")
  const needsHelp = giftNeedsHelp({ livesIn, alreadyMember })
  const today = useMemo(() => pacificToday(), [])
  const minDate = addDays(today, 1)
  const maxDate = (() => {
    const far = addDays(today, GIFT_SEND_MAX_DAYS)
    return start === "january" && far > GIFT_JANUARY_LAST_SEND ? GIFT_JANUARY_LAST_SEND : far
  })()
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !available || needsHelp) return
    setBusy(true)
    setError("")
    try {
      const body = { ...Object.fromEntries(new FormData(event.currentTarget)), adClickIds: readAdClickIds() }
      trackAdEvent("InitiateCheckout", { value: GIFT_PRICE, currency: "USD", content_name: "gift" })
      const response = await fetch("/api/checkout/gift", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const result = await response.json()
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error || "Gift checkout could not open. Please try again.")
      window.location.assign(result.checkoutUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gift checkout could not open. Please try again.")
      setBusy(false)
    }
  }
  const input = "block w-full mt-2 border border-[var(--color-border)] rounded-lg p-3 bg-white focus:outline-2 focus:outline-black focus:outline-offset-2"
  const choice = "flex items-start gap-3 border rounded-lg p-4 border-[var(--color-border)] cursor-pointer"
  return (
    <form onSubmit={submit} className="space-y-5">
      {!available && <p role="status" className="p-4 rounded-lg bg-[var(--color-orange-light)] leading-relaxed">{closed ? "Happy Mail is full for now." : "Gift checkout is not open yet."} {closed ? <a href="/happy-mail" className="underline">Join the waitlist.</a> : "Please check back soon."}</p>}
      <fieldset disabled={busy || !available} className="space-y-5">
        <legend className="font-semibold mb-4">Who is it for?</legend>
        <fieldset>
          <legend className="mb-3">Where do they live?</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className={choice}><input className="mt-1" type="radio" name="livesIn" value="us" required checked={livesIn === "us"} onChange={() => setLivesIn("us")} />In the US</label>
            <label className={choice}><input className="mt-1" type="radio" name="livesIn" value="abroad" checked={livesIn === "abroad"} onChange={() => setLivesIn("abroad")} />Outside the US</label>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3">Do they already get Happy Mail?</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className={choice}><input className="mt-1" type="radio" name="alreadyMember" value="no" required checked={alreadyMember === "no"} onChange={() => setAlreadyMember("no")} />No, or I&apos;m not sure</label>
            <label className={choice}><input className="mt-1" type="radio" name="alreadyMember" value="yes" checked={alreadyMember === "yes"} onChange={() => setAlreadyMember("yes")} />Yes, they do</label>
          </div>
        </fieldset>
        <div role="status">
          {needsHelp && <p className="p-4 rounded-lg bg-[var(--color-orange-light)] leading-relaxed">{GIFT_HELP_COPY[needsHelp]} <a className="underline font-semibold" href="mailto:help@amytangerine.com?subject=A%20Happy%20Mail%20gift">Email us</a></p>}
        </div>
        {!needsHelp && <>
        <div className="grid sm:grid-cols-2 gap-4">
          <label>First name<input className={input} name="firstName" autoComplete="off" maxLength={80} required /></label>
          <label>Last name<input className={input} name="lastName" autoComplete="off" maxLength={80} required /></label>
        </div>
        <label className="block">Their email<input className={input} name="email" type="email" autoComplete="off" maxLength={254} required aria-describedby="gift-email-help" /></label>
        <p id="gift-email-help" className="text-sm leading-relaxed text-ink-soft">Use their email, not yours. Their gift email goes to this address. Double-check it before continuing.</p>
        <label className="block">Your name<input className={input} name="senderName" autoComplete="name" maxLength={160} required /></label>
        <label className="block">A note from you <span className="text-sm">(optional)</span><textarea className={input} name="message" rows={3} maxLength={500} /></label>
        <fieldset aria-describedby="gift-send-help">
          <legend className="font-semibold mb-3">When should we email them?</legend>
          <label className="flex items-start gap-3 border rounded-lg p-4 mb-3 border-[var(--color-border)] cursor-pointer"><input className="mt-1" type="radio" name="send" value="now" checked={send === "now"} onChange={() => setSend("now")} />Right after you check out</label>
          <label className="flex items-start gap-3 border rounded-lg p-4 border-[var(--color-border)] cursor-pointer"><input className="mt-1" type="radio" name="send" value="date" checked={send === "date"} onChange={() => setSend("date")} />On a day you choose</label>
          {send === "date" && (
            <label className="block mt-3">Send it on<input className={input} name="sendOn" type="date" min={minDate} max={maxDate} required /></label>
          )}
          <p id="gift-send-help" className="text-sm leading-relaxed mt-3 text-ink-soft">The email has your note and a link to claim their gift. Pick a day to keep it a surprise until a birthday or holiday.</p>
        </fieldset>
        <fieldset aria-describedby="gift-start-help">
          <legend className="font-semibold mb-3">When would you like their mail to start?</legend>
          <label className="flex items-start gap-3 border rounded-lg p-4 mb-3 border-[var(--color-border)] cursor-pointer"><input className="mt-1" type="radio" name="start" value="next" checked={start === "next"} onChange={() => setStart("next")} />With the next available envelope</label>
          <label className="flex items-start gap-3 border rounded-lg p-4 border-[var(--color-border)] cursor-pointer"><input className="mt-1" type="radio" name="start" value="january" checked={start === "january"} onChange={() => setStart("january")} />In January 2027</label>
          <p id="gift-start-help" className="text-sm leading-relaxed mt-3 text-ink-soft">If you choose January, we set their first envelope to January 2027 after they claim it.</p>
        </fieldset>
        </>}
      </fieldset>
      {!needsHelp && <p className="text-sm leading-relaxed">At checkout, use your own details. Your recipient enters their address separately when they redeem.</p>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {!needsHelp && <button disabled={busy || !available} className="cta-primary w-full">{busy ? "Opening gift checkout…" : "Continue to gift checkout · $72"}</button>}
    </form>
  )
}
