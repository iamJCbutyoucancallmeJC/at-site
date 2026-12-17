"use client"

// /happy-mail-international — International Happy Mail (IHM) landing page.
//
// Mirrors the /happy-mail landing (commit 61f0584 pattern: rich landing, the PDP
// /shop/happy-mail-international redirects here) but for the intl product:
//  - TWO plans (Monthly + 6-Month), both shown in the visitor's currency
//  - IHM pricing + "first in your market" framing
//  - IHM-relevant FAQ (this reader IS international)
//  - a header treatment that will carry the IHM stamp (placeholder until Amy's art)
//  - a US-visitor cross-link to /happy-mail (US can VIEW but not purchase; no auto-
//    redirect — the fragile geo-routing was removed 2026-05-29).
//
// Built as a clone of happy-mail-client.tsx (not a parameterization) so the high-
// traffic US page is untouched. Dedup is a tracked follow-up.

import Image from "next/image"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import FaqAccordion from "@/components/faq-accordion"
import HmWaitlistForm from "@/components/hm-waitlist-form"
import { useHmClosed, HmButtonPlaceholder } from "@/components/hm-closed"
import TrackableLink from "@/components/trackable-link"
import { useCart } from "@/context/cart"
import { trackEvent } from "@/lib/analytics"
import { formatMoney, formatMoneyWhole, type Money } from "@/lib/money"
import type { IhmPricing } from "@/lib/display-price"
import {
  IHM_VARIANT_GID,
  IHM_SELLING_PLAN,
  IHM_PRICE_USD as PRICE,
  IHM_VARIANT_6MONTH_GID,
  IHM_SELLING_PLAN_6MONTH,
  IHM_PRICE_6MONTH_USD as PRICE_6MONTH,
  IHM_6MONTH_READY,
  hmFaqForState,
  ihmFaqWithPricing,
  IHM_BOX_CONTENTS as BOX_CONTENTS,
  IHM_TESTIMONIALS as TESTIMONIALS,
  IHM_FAQ_ITEMS as FAQ_ITEMS,
  IHM_COUNTRY_LIST,
} from "@/lib/happy-mail-content"

// Shape (JC 2026-06-01): TWO-TIER. Monthly ($16) + 6-Month ($90 = "save $6") intl tiers,
// both LIVE. The 6-month card renders when IHM_6MONTH_READY (variant + selling plan IDs set).
// Prices shown (2026-12-05): BOTH plans and the saving in the visitor's currency, from the
// server's @inContext read (lib/display-price.ts ihmPricing); the USD figures below are the
// fallback when that read is unavailable. The "AIR MAIL/INTL" stamp treatment is still held
// OFF pending Amy's pick (ihm-stamp.tsx / t679).

// USD fallback: what the page showed before localization, and what it shows when no
// localized read is available (local dev, no geo header, a US visitor, a fetch failure).
const USD_PRICING: IhmPricing = {
  monthly: { amount: PRICE.toFixed(2), currencyCode: "USD" },
  sixMonth: { amount: PRICE_6MONTH.toFixed(2), currencyCode: "USD" },
  saving: { amount: (PRICE * 6 - PRICE_6MONTH).toFixed(2), currencyCode: "USD" },
}

// The cart line and the click event carry the price the visitor saw, in the currency
// they saw it in: the same shape components/product-card.tsx uses for shop items, so an
// international cart stays in one currency. /api/checkout/cart reads only variant +
// selling plan; Shopify prices the checkout itself.
function SubscribeButton({ plan, label, price }: { plan: "monthly" | "6-month"; label: string; price: Money }) {
  const { addItem } = useCart()
  function handle() {
    const amount = parseFloat(price.amount)
    if (plan === "6-month") {
      addItem({
        variantId: IHM_VARIANT_6MONTH_GID,
        productHandle: "happy-mail-international",
        title: "International Happy Mail — 6-Month Subscription",
        price: formatMoney(price),
        priceAmount: amount,
        imageUrl: "/images/products/happy-mail-international/1.jpg",
        sellingPlanId: IHM_SELLING_PLAN_6MONTH,
      })
      trackEvent("hm_subscribe_click", { plan: "6-month-intl", price: amount.toString(), currency: price.currencyCode, source: "happy-mail-international", page: "happy-mail-international" })
      return
    }
    addItem({
      variantId: IHM_VARIANT_GID,
      productHandle: "happy-mail-international",
      title: "International Happy Mail — Monthly Subscription",
      price: formatMoney(price),
      priceAmount: amount,
      imageUrl: "/images/products/happy-mail-international/1.jpg",
      sellingPlanId: IHM_SELLING_PLAN,
    })
    trackEvent("hm_subscribe_click", { plan: "monthly-intl", price: amount.toString(), currency: price.currencyCode, source: "happy-mail-international", page: "happy-mail-international" })
  }
  return (
    <button onClick={handle} className="cta-primary w-full" style={{ paddingInline: "1rem" }}>
      {label}
    </button>
  )
}

export default function HappyMailInternationalClient({ pricing }: { pricing?: IhmPricing | null }) {
  // pricing is both plans @inContext from Shopify, in the visitor's currency (AU$25.00 /mo,
  // AU$144 /6 months, save AU$6). Falls back to the USD figures when absent (US visitor /
  // local dev / no geo header / fetch failure).
  const localized = pricing != null
  const { monthly, sixMonth, saving } = pricing ?? USD_PRICING
  const priceLabel = formatMoney(monthly) // "AU$25.00", "£13.00", "$16.00"
  const sixMonthLabel = formatMoneyWhole(sixMonth) // "AU$144", "£72", "$90"
  const savingLabel = saving ? formatMoneyWhole(saving) : null // "AU$6", "$6"; null = no claim
  // October 2026 cap (t1702): international envelopes count against the same 444.
  const closed = useHmClosed()
  return (
    <main className="min-h-screen" style={{ background: "var(--color-white)" }}>
      <PageEngagementTracker page="happy-mail-international" />

      {/* ── Hero ── */}
      <section className="px-4 md:px-10 pt-10 md:pt-16 pb-8 md:pb-10">
        <div className="max-w-6xl mx-auto">
          {/* NOTE: an IHM "AIR MAIL / INTL" stamp treatment is built but held OFF for launch
              (JC 2026-05-30). The asset + 3 SVG alternates live in app/happy-mail-international/
              ihm-stamp.tsx; re-add <IhmStamp> here when Amy picks one. Post-launch: t679 (clean
              stamp PNG re-export). */}
          <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: "var(--color-orange-ink)" }}>International · Monthly Subscription</p>
          <h1 className="text-[36px] md:text-[52px] font-bold leading-[1.05] tracking-tight mb-4" style={{ color: "var(--color-ink)" }}>Every month, a letter from Amy.</h1>
          <p className="text-[16px] md:text-[18px] leading-relaxed max-w-xl mb-3" style={{ color: "var(--color-ink-soft)" }}>The good kind of mail, now shipping to 19 countries.</p>
          {/* US-visitor cross-link (US can see this page but can't buy the intl product). */}
          <p className="text-[13px] mb-8" style={{ color: "var(--color-ink-soft)" }}>
            In the US?{" "}
            <TrackableLink href="/happy-mail" event="nav_click" eventData={{ link_text: "US Happy Mail", page: "happy-mail-international" }} className="font-semibold underline" style={{ color: "var(--color-orange-ink)" }}>
              Subscribe to US Happy Mail here →
            </TrackableLink>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4 mb-8">
            {BOX_CONTENTS.map((item) => (
              <div key={item.label}>
                <div className="relative aspect-square bg-gray-50 rounded-xl overflow-hidden mb-2">
                  <Image src={item.img} alt={item.label} fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
                </div>
                <p className="text-[13px] font-semibold leading-snug" style={{ color: "var(--color-ink)" }}>{item.label}</p>
                <p className="text-[12px] leading-snug" style={{ color: "var(--color-ink-soft)" }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Subscribe (two-tier: Monthly + 6-Month, both live) ── */}
      <section id="subscribe" className="px-4 md:px-10 pb-12 md:pb-16">
        {closed ? (
          <div className="max-w-2xl mx-auto">
            <HmWaitlistForm page="happy-mail-international" />
          </div>
        ) : (
        <div className={`mx-auto grid gap-4 ${IHM_6MONTH_READY ? "max-w-2xl sm:grid-cols-2" : "max-w-md"}`}>
          {/* Monthly */}
          <div className="rounded-2xl p-6 border-2 relative flex flex-col" style={{ background: "var(--color-white)", borderColor: "var(--color-border)" }}>
            <p className="text-[12px] uppercase tracking-[0.15em] font-semibold mb-2" style={{ color: "var(--color-orange-ink)" }}>Monthly · International</p>
            <div className="flex items-end gap-1 mb-1">
              <span className="text-[36px] font-bold leading-none" style={{ color: "var(--color-ink)" }}>{priceLabel}</span>
              <span className="text-[13px] mb-1" style={{ color: "var(--color-ink-soft)" }}>/month</span>
            </div>
            <p className="text-[12px] mb-4 flex-1" style={{ color: "var(--color-ink-soft)" }}>Postage included · cancel anytime</p>
            {closed === null ? <HmButtonPlaceholder /> : <SubscribeButton plan="monthly" label={`Subscribe · ${priceLabel}/mo`} price={monthly} />}
          </div>

          {/* 6-Month (renders only when the tier is live) */}
          {IHM_6MONTH_READY && (
            <div className="rounded-2xl p-6 border-2 relative flex flex-col" style={{ background: "var(--color-white)", borderColor: "var(--color-orange)" }}>
              {savingLabel && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-[11px] uppercase tracking-[0.12em] font-bold rounded-full text-ink whitespace-nowrap" style={{ background: "var(--color-teal)" }}>Save {savingLabel} with 6 months</span>
              )}
              <p className="text-[12px] uppercase tracking-[0.15em] font-semibold mb-2" style={{ color: "var(--color-orange-ink)" }}>6-Month · International</p>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-[36px] font-bold leading-none" style={{ color: "var(--color-ink)" }}>{sixMonthLabel}</span>
                <span className="text-[13px] mb-1" style={{ color: "var(--color-ink-soft)" }}>/6 months</span>
              </div>
              <p className="text-[12px] mb-4 flex-1" style={{ color: "var(--color-ink-soft)" }}>
                {localized
                  ? "Billed once every 6 months · postage included"
                  : "Billed once every 6 months · postage included · USD, shown in your local currency at checkout"}
              </p>
              {closed === null ? <HmButtonPlaceholder /> : <SubscribeButton plan="6-month" label={`Subscribe · ${sixMonthLabel}/6mo`} price={sixMonth} />}
            </div>
          )}
        </div>
        )}
        {closed ? (
          <p className="text-center text-[12px] mt-4" style={{ color: "var(--color-ink-soft)" }}>Happy Mail reopens October 16. Ships around the 15th. International postage included.</p>
        ) : (
        <p className="text-center text-[12px] mt-4" style={{ color: "var(--color-ink-soft)" }}>
          <span className="font-semibold" style={{ color: "var(--color-orange-ink)" }}>First in your market</span> — subscribe now and lock in this rate. Ships around the 15th. International postage included.
        </p>
        )}
      </section>

      {/* ── Editorial ── */}
      <section className="py-12 md:py-16 px-4 md:px-10" style={{ background: "var(--color-white)" }}>
        <div className="max-w-2xl mx-auto">
          <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: "var(--color-orange-ink)" }}>
            Let me send you mail
          </p>
          <h2 className="text-[26px] md:text-[34px] font-bold leading-tight tracking-tight mb-5" style={{ color: "var(--color-ink)" }}>
            Happy mail, worldwide!
          </h2>
          <p className="text-[16px] md:text-[18px] leading-relaxed mb-5" style={{ color: "var(--color-ink-soft)" }}>
            Once a month, you&rsquo;ll get an envelope from me filled with fresh &amp; juicy bits I designed
            and actually use for paper crafting and journaling: a 4&times;6 sticker sheet, die cuts, and some
            surprises. Plus a little note.
          </p>
          <p className="text-[16px] md:text-[18px] leading-relaxed mb-8" style={{ color: "var(--color-ink-soft)" }}>
            Same envelope our US subscribers love &mdash; now mailed to your door in {IHM_COUNTRY_LIST},
            with international postage already included in the price.
          </p>

          <p className="text-[12px] uppercase tracking-[0.15em] font-semibold mb-4" style={{ color: "var(--color-ink)" }}>
            What&rsquo;s inside
          </p>
          <ul className="space-y-3 mb-8">
            {[
              "Ephemera (die cuts), made in the USA",
              "Exclusive first look at our newest 4×6 sticker sheet (not available anywhere else online)",
              "A note from me about what I'm making, loving, or thinking about",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-[15px] md:text-[16px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
                <span aria-hidden className="select-none" style={{ color: "var(--color-orange-ink)" }}>&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="text-[14px] font-semibold" style={{ color: "var(--color-orange-ink)" }}>
            Limited spots available.
          </p>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-12 md:py-16 px-4 md:px-10" style={{ background: "var(--color-gray-light)" }}>
        <h2 className="text-[15px] md:text-[17px] uppercase tracking-[0.12em] font-semibold text-center mb-8 md:mb-10" style={{ color: "var(--color-ink)" }}>
          Fan mail
        </h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="rounded-xl p-5 flex flex-col" style={{ background: "var(--color-white)", border: "1px solid var(--color-border)" }}>
              <p className="text-[13px] leading-relaxed flex-1 mb-4" style={{ color: "var(--color-ink-soft)" }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div>
                <p className="text-[12px] font-semibold" style={{ color: "var(--color-ink)" }}>{t.name}</p>
                <p className="text-[12px]" style={{ color: "var(--color-ink-soft)" }}>{t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-12 md:py-16 px-4 md:px-10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-[15px] md:text-[17px] uppercase tracking-[0.12em] font-semibold mb-8" style={{ color: "var(--color-ink)" }}>
            Questions?
          </h2>
          <FaqAccordion items={hmFaqForState(ihmFaqWithPricing(FAQ_ITEMS, { sixMonth: sixMonthLabel, saving: savingLabel }), closed === true)} />
        </div>
      </section>
    </main>
  )
}
