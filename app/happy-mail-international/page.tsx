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
// 2026-12-05: BOTH plans and the saving come from what checkout charges in the
// visitor's currency, read off a priced cart (lib/display-price.ts ihmPricing).
// Until then the 6-month card was a flat USD "$90 / save $6" next to a localized
// monthly price, which an Australian reader (AU$25/mo) read as a $60 saving.

import type { Metadata } from "next"
import { priceLinesInCountry } from "@/lib/shopify"
import { ihmPricing, type IhmPricing } from "@/lib/display-price"
import { getIhmVisitorCountry } from "@/lib/geo"
import {
  IHM_VARIANT_GID,
  IHM_SELLING_PLAN,
  IHM_VARIANT_6MONTH_GID,
  IHM_SELLING_PLAN_6MONTH,
} from "@/lib/happy-mail-content"
import HappyMailInternationalClient from "./happy-mail-international-client"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "International Happy Mail — Amy Tangerine",
  description:
    "Monthly Happy Mail shipped to 19 countries, including Canada, the UK, Australia, New Zealand, and Japan. International postage included.",
}

// One priced cart per country per hour, not per page view. Market prices move with
// Shopify's exchange-rate refresh, which is daily at most; checkout always re-prices.
const PRICING_TTL_MS = 60 * 60 * 1000
const pricingCache = new Map<string, { at: number; pricing: IhmPricing | null }>()

async function getIhmPricing(country: string): Promise<IhmPricing | null> {
  // The intl product is not sold in the US market (and "US" is also the no-geo
  // fallback), so there is nothing to price: the page shows its USD figures.
  if (country === "US") return null
  const hit = pricingCache.get(country)
  if (hit && Date.now() - hit.at < PRICING_TTL_MS) return hit.pricing
  try {
    const lines = await priceLinesInCountry(country, [
      { variantId: IHM_VARIANT_GID, sellingPlanId: IHM_SELLING_PLAN },
      { variantId: IHM_VARIANT_6MONTH_GID, sellingPlanId: IHM_SELLING_PLAN_6MONTH },
    ])
    const pricing = ihmPricing(lines)
    pricingCache.set(country, { at: Date.now(), pricing })
    return pricing
  } catch (err) {
    console.error(`[happy-mail-international] localized pricing unavailable for ${country}, showing USD`, err)
    return null
  }
}

export default async function HappyMailInternationalPage() {
  // Localized pricing for display. Country drives the market both plans are priced in
  // (CA$/AU$/£); it never changes which page a visitor lands on. Null (the client shows
  // the flat USD figures) on local dev / no header / a US visitor / a Shopify failure.
  // IHM-only list (t2196): the 13 countries added 11/19 get their local price here
  // without joining the site-wide SUPPORTED_COUNTRIES.
  const country = await getIhmVisitorCountry()
  const pricing = await getIhmPricing(country)

  return <HappyMailInternationalClient pricing={pricing} />
}
