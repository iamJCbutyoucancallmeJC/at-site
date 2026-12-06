// /happy-mail-international — International Happy Mail (IHM) landing page.
//
// Mirrors /happy-mail (commit 61f0584): a rich landing surface. The PDP
// /shop/happy-mail-international redirects here (see app/shop/[slug]/page.tsx).
// IHM is intl-market-scoped (19 countries, lib/geo.ts IHM_COUNTRIES); a US visitor can VIEW this page but
// cannot purchase the intl product, so the page cross-links US readers to
// /happy-mail. No country-based routing (removed 2026-05-29).
//
// Unlike the US /happy-mail landing (static, flat $13), this page resolves the
// visitor's country and fetches the IHM product @inContext so the displayed
// prices localize (CA$24 / AU$25 / £13) instead of showing flat $16 USD.
// JC+Amy decision 2026-05-30: intl page shows in-country currency on the page,
// not only at checkout. Requires force-dynamic (reads per-request country).
// 2026-12-05: BOTH plans and the saving come from the same @inContext product
// (lib/display-price.ts ihmPricing). Until then the 6-month card was a flat USD
// "$90 / save $6" next to a localized monthly price, which an Australian reader
// (AU$25/mo) read as a $60 saving.

import type { Metadata } from "next"
import { getProductByHandle } from "@/lib/shopify"
import { ihmPricing } from "@/lib/display-price"
import { getIhmVisitorCountry } from "@/lib/geo"
import HappyMailInternationalClient from "./happy-mail-international-client"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "International Happy Mail — Amy Tangerine",
  description:
    "Monthly Happy Mail shipped to 19 countries, including Canada, the UK, Australia, New Zealand, and Japan. International postage included.",
}

export default async function HappyMailInternationalPage() {
  // Localized pricing for display. Country drives @inContext pricing only (CA$/AU$/£).
  // Falls back to null (client shows the flat USD figures) on local dev / no header /
  // a US visitor (the product is null in the US market) / a Shopify fetch failure.
  // IHM-only list (t2196): the 13 countries added 11/19 get their local price here
  // without joining the site-wide SUPPORTED_COUNTRIES.
  const country = await getIhmVisitorCountry()
  let pricing = null
  try {
    const product = await getProductByHandle("happy-mail-international", country)
    pricing = ihmPricing(product)
  } catch (err) {
    console.error("[happy-mail-international] localized pricing unavailable, showing USD", err)
  }

  return <HappyMailInternationalClient pricing={pricing} />
}
