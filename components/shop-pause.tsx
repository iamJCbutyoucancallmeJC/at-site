"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { trackEvent } from "@/lib/analytics"
import { PAUSE_BODY, PAUSE_BUTTONS, PAUSE_EYEBROW, PAUSE_HEADLINE, shopIsPaused } from "@/lib/shop-pause"

// The holiday break (vault t2272). Returns null until mounted, then whether the shop
// is paused in Pacific time. Same shape as useHmClosed (components/hm-closed.tsx): the
// date is read in the browser after hydration, or the server and client renders differ.
export function useShopPaused(): boolean | null {
  const [paused, setPaused] = useState<boolean | null>(null)
  useEffect(() => setPaused(shopIsPaused()), [])
  return paused
}

// The /shop banner while the break is on. Renders nothing before mount or outside it.
export default function ShopPauseBanner() {
  const paused = useShopPaused()
  if (!paused) return null
  return (
    <section className="mx-4 md:mx-10 mt-6 md:mt-8" aria-label="Holiday break">
      <div className="rounded-2xl p-6 md:p-8" style={{ background: "var(--color-paper)" }}>
        <p
          className="text-[12px] md:text-[13px] font-bold uppercase tracking-[0.12em] leading-tight mb-2"
          style={{ color: "var(--color-orange-ink)" }}
        >
          {PAUSE_EYEBROW}
        </p>
        <h2 className="text-[22px] md:text-[28px] font-bold leading-[1.2] tracking-tight mb-2" style={{ color: "var(--color-ink)" }}>
          {PAUSE_HEADLINE}
        </h2>
        <p className="text-[16px] md:text-[18px] leading-relaxed max-w-[42rem] mb-5" style={{ color: "var(--color-ink)" }}>
          {PAUSE_BODY}
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {PAUSE_BUTTONS.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className={`${b.primary ? "cta-primary" : "cta-secondary"} w-full sm:w-auto text-center`}
              onClick={() => trackEvent("section_link_click", { section: "holiday_break", cta_text: b.label, page: "shop" })}
            >
              {b.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
