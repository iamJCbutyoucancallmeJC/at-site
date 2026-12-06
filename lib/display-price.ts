import type { ShopifyPrice, ShopifyProduct } from "@/lib/shopify"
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
// reader saw a $60 saving that does not exist. Both plans must come from the same
// @inContext product. The 6-month variant is priced PER DELIVERY (see above), so its
// six-month total is 6 x that variant's localized price; that is what Recharge bills
// (CA$132 verified at checkout 2026-06-16).
export type IhmPricing = {
  monthly: ShopifyPrice   // one month
  sixMonth: ShopifyPrice  // the six-month total, billed once
  // 6 x monthly minus the six-month total, in the same currency. Null when that is
  // not positive, so the page never claims a saving the market's rounding undid.
  saving: ShopifyPrice | null
}

function cents(p: ShopifyPrice): number | null {
  const n = Math.round(parseFloat(p.amount) * 100)
  return Number.isFinite(n) ? n : null
}

/**
 * Localized IHM pricing from the @inContext product, or null when it cannot be read
 * (no product in this market, a variant missing, or mixed currencies), in which case
 * the page shows its USD figures.
 */
export function ihmPricing(product: ShopifyProduct | null): IhmPricing | null {
  if (!product) return null
  const monthlyVariant = product.variants.nodes.find((v) => v.id === IHM_VARIANT_GID)
  const perDelivery = product.variants.nodes.find((v) => v.id === IHM_VARIANT_6MONTH_GID)
  if (!monthlyVariant || !perDelivery) return null
  if (monthlyVariant.price.currencyCode !== perDelivery.price.currencyCode) return null
  const monthlyCents = cents(monthlyVariant.price)
  const perDeliveryCents = cents(perDelivery.price)
  if (monthlyCents === null || perDeliveryCents === null || monthlyCents <= 0 || perDeliveryCents <= 0) return null
  const currencyCode = monthlyVariant.price.currencyCode
  const sixMonthCents = perDeliveryCents * 6
  const savingCents = monthlyCents * 6 - sixMonthCents
  const money = (c: number): ShopifyPrice => ({ amount: (c / 100).toFixed(2), currencyCode })
  return {
    monthly: money(monthlyCents),
    sixMonth: money(sixMonthCents),
    saving: savingCents > 0 ? money(savingCents) : null,
  }
}
