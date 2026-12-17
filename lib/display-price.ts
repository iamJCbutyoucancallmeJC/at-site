import type { PricedLine, ShopifyPrice, ShopifyProduct } from "@/lib/shopify"
import { formatMoney } from "@/lib/money"
import { HM_VARIANT_6MONTH_GID, IHM_VARIANT_GID, IHM_VARIANT_6MONTH_GID } from "@/lib/happy-mail-content"

// Why this file exists (Amy flagged the /shop tile reading "$12.00" on 2026-09-16):
// Shopify's priceRange.minVariantPrice is NOT the entry price for either Happy Mail
// product. Both 6-month prepaid plans are priced PER DELIVERY, because Recharge's
// prepaid Variant-Level model multiplies the variant price by the number of deliveries
// (US: $12 x6 = $72; intl: $15 x6 = $90 — see the vault's
// recharge-prepaid-pricing-CANONICAL-2026-06-16.md). Those per-delivery variant prices
// are internal billing math: nobody is ever charged $12 or $15. But they ARE the
// cheapest variant, so every surface that priced a product off minVariantPrice showed
// the per-delivery number — $12.00 on the US tile, CA$22.00/£12.00 on the intl landing
// where the real monthly is CA$23.00/£13.00.
//
// The variant prices themselves must NOT be "corrected" in Shopify: repricing them
// changes what the prepaid plans charge (that is exactly how the CA$759 overcharge
// happened in June). The fix is display-side: skip the per-delivery variants when
// deciding what price to show.
const PER_DELIVERY_VARIANT_GIDS = new Set([HM_VARIANT_6MONTH_GID, IHM_VARIANT_6MONTH_GID])

/**
 * The lowest price a customer can actually pay for this product, in the visitor's
 * currency (@inContext already applied by the caller's query). Falls back to
 * minVariantPrice when every variant is per-delivery — which happens when a market
 * scopes out the real ones (e.g. the US Happy Mail product viewed from Canada).
 */
export function displayPrice(product: ShopifyProduct): ShopifyPrice {
  const payable = product.variants.nodes.filter((v) => !PER_DELIVERY_VARIANT_GIDS.has(v.id))
  if (payable.length === 0) return product.priceRange.minVariantPrice
  return payable.reduce(
    (lowest, v) => (parseFloat(v.price.amount) < parseFloat(lowest.amount) ? v.price : lowest),
    payable[0].price
  )
}

/** displayPrice, formatted for render ("$13.00", "CA$23.00", "£13.00"). */
export function formatDisplayPrice(product: ShopifyProduct): string {
  return formatMoney(displayPrice(product))
}

/**
 * True when the variants a shopper can pick between carry more than one price
 * (so a tile says "From $10" rather than a number that is only sometimes right).
 */
export function hasPriceSpread(product: ShopifyProduct): boolean {
  const amounts = new Set(
    product.variants.nodes
      .filter((v) => !PER_DELIVERY_VARIANT_GIDS.has(v.id))
      .map((v) => parseFloat(v.price.amount))
  )
  return amounts.size > 1
}

// ── International Happy Mail: both plans in the visitor's currency ──────────────
//
// 2026-12-05 (J.A. Menzies, AU): the IHM page showed the monthly price localized
// (AU$25) but the 6-month plan as a flat "$90 / save $6" in USD, so an Australian
// reader saw a $60 saving that does not exist. Both plans must show what checkout
// charges in the visitor's currency. The 6-month figure cannot be derived from the
// variant price above (per delivery) or by multiplying it: Shopify prices the selling
// plan's fixed $90 policy by market conversion and rounding (AU$139 while 6 x the
// per-delivery AU$24 is 144). So both figures are read off a priced cart
// (lib/shopify.ts priceLinesInCountry), the same thing checkout computes.
export type IhmPricing = {
  monthly: ShopifyPrice   // one month, on the monthly plan
  sixMonth: ShopifyPrice  // the six-month total, billed once, on the 6-month plan
  // 6 x monthly minus the six-month total, in the same currency. Null when that is
  // not positive, so the page never claims a saving the market's rounding undid.
  saving: ShopifyPrice | null
}

function cents(p: ShopifyPrice): number | null {
  const n = Math.round(parseFloat(p.amount) * 100)
  return Number.isFinite(n) ? n : null
}

/**
 * Localized IHM pricing from the priced cart lines for the visitor's country, or null
 * when it cannot be trusted (a line missing because the market does not sell it, mixed
 * currencies, or a 6-month line that priced as a bare per-delivery variant because the
 * plan did not attach), in which case the page shows its USD figures.
 */
export function ihmPricing(lines: PricedLine[] | null): IhmPricing | null {
  if (!lines) return null
  const monthlyLine = lines.find((l) => l.variantId === IHM_VARIANT_GID)
  const sixMonthLine = lines.find((l) => l.variantId === IHM_VARIANT_6MONTH_GID)
  if (!monthlyLine || !sixMonthLine) return null
  if (monthlyLine.price.currencyCode !== sixMonthLine.price.currencyCode) return null
  const monthlyCents = cents(monthlyLine.price)
  const sixMonthCents = cents(sixMonthLine.price)
  if (monthlyCents === null || sixMonthCents === null || monthlyCents <= 0) return null
  // A six-month total below three months of the monthly price means the selling plan
  // did not attach and the line priced as the bare per-delivery variant. Never show that.
  if (sixMonthCents < monthlyCents * 3) return null
  const currencyCode = monthlyLine.price.currencyCode
  const savingCents = monthlyCents * 6 - sixMonthCents
  const money = (c: number): ShopifyPrice => ({ amount: (c / 100).toFixed(2), currencyCode })
  return {
    monthly: money(monthlyCents),
    sixMonth: money(sixMonthCents),
    saving: savingCents > 0 ? money(savingCents) : null,
  }
}
