// What a product IS for the shop surfaces (design finish, Phase 2, 2026-11-10): sold
// out, a preorder, a subscription, a download, one thing or a choice of several.
// One home so the card, the buy box and the cart agree. No environment reads, so
// client components can import it.

import type { ShopifyProduct, ShopifyVariant } from "@/lib/shopify"
import { HM_VARIANT_6MONTH_GID, IHM_VARIANT_6MONTH_GID } from "@/lib/happy-mail-content"

// The 6-month Happy Mail variants are per-delivery billing rows for Recharge, not a
// choice a shopper makes here (lib/display-price.ts has the history).
const PER_DELIVERY_VARIANT_GIDS = new Set([HM_VARIANT_6MONTH_GID, IHM_VARIANT_6MONTH_GID])

export function isSubscriptionProduct(p: ShopifyProduct): boolean {
  return (
    p.tags.includes("subscription") ||
    p.handle === "happy-mail" ||
    p.handle === "happy-mail-international"
  )
}

export function isDigitalProduct(p: ShopifyProduct): boolean {
  return (
    p.tags.includes("printables") ||
    p.tags.includes("printable") ||
    p.tags.includes("digital-downloads") ||
    p.collections.nodes.some((c) => c.handle === "printables")
  )
}

export function isNewProduct(p: ShopifyProduct): boolean {
  return p.tags.includes("new")
}

/** Not new, but back after a while away (tag `back`): Prepare to Be Inspired, a 2026
 *  printable that returned for January 2027 (JC 12/27). */
export function isBackProduct(p: ShopifyProduct): boolean {
  return p.tags.includes("back")
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]

/** The month a "<Month> MAP Your Month" printable is for (0 to 11), else null. */
export function mapMonth(p: ShopifyProduct): number | null {
  const m = /^(\w+) MAP Your Month/i.exec(p.title.trim())
  const i = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1
  return i === -1 ? null : i
}

/** The month people are planning for, in Amy's time zone: this month, or next month from
 *  the 20th on (on 12/27 Amy asked for January, then February). */
export function planningMonth(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "numeric", day: "numeric" }).formatToParts(now)
  const month = Number(parts.find((x) => x.type === "month")?.value) - 1
  const day = Number(parts.find((x) => x.type === "day")?.value)
  return day >= 20 ? (month + 1) % 12 : month
}

/** How many ranks lead the shop; a printable ranked under this shows in the All grid too. */
export const LEAD_RANKS = 4

/**
 * Where a product sits in the Featured order (Amy 12/27, three notes in one afternoon):
 * 0 new, 1 back after a while away, 2 the MAP page for the month being planned, 3 the MAP
 * page for the month after, 4 anything else marked down, 5 the rest in Shopify's order.
 * New and back are tags in Shopify; the two months turn over by the calendar; sale is the
 * compare-at price. Nothing here is a list of products.
 */
export function leadRank(p: ShopifyProduct, now: Date = new Date()): number {
  if (isNewProduct(p)) return 0
  if (isBackProduct(p)) return 1
  const m = mapMonth(p)
  if (m !== null) {
    const ahead = (m - planningMonth(now) + 12) % 12
    if (ahead < 2) return 2 + ahead
  }
  return isOnSale(p) ? 4 : 5
}

/** The variants a shopper actually picks between. */
export function choosableVariants(p: ShopifyProduct): ShopifyVariant[] {
  return p.variants.nodes.filter((v) => !PER_DELIVERY_VARIANT_GIDS.has(v.id))
}

/** More than one real variant: the card says Choose options and the page shows a picker. */
export function hasOptions(p: ShopifyProduct): boolean {
  return choosableVariants(p).length > 1
}

/** The variant a one-tap add uses: the first that can be bought, else the first. */
export function defaultVariant(p: ShopifyProduct): ShopifyVariant | undefined {
  const vs = choosableVariants(p)
  return vs.find((v) => v.availableForSale) ?? vs[0] ?? p.variants.nodes[0]
}

/** Sells, but from stock that is not here yet. Ask neverPreorder(product) first. */
export function isPreorderVariant(v: ShopifyVariant | undefined): boolean {
  return !!v && v.availableForSale && v.currentlyNotInStock === true
}

/** A download or a subscription has no stock to wait for. Shopify still reports both as
 *  "not in stock" (nothing is counted), so all 22 printables read Preorder on the card,
 *  the badge and the page button from 11/10 until 11/26. */
export function neverPreorder(p: ShopifyProduct): boolean {
  return isDigitalProduct(p) || isSubscriptionProduct(p)
}

/** Every buyable variant is a preorder (the badge and the card button read Preorder). */
export function isPreorderProduct(p: ShopifyProduct): boolean {
  if (neverPreorder(p)) return false
  const buyable = choosableVariants(p).filter((v) => v.availableForSale)
  return buyable.length > 0 && buyable.every((v) => v.currentlyNotInStock === true)
}

/** Ships from the studio: a thing in a package, not a download or a subscription.
 *  The holiday break (lib/shop-pause.ts) pauses exactly these. */
export function shipsFromStudio(p: ShopifyProduct): boolean {
  return !isDigitalProduct(p) && !isSubscriptionProduct(p)
}

/** "Default Title" is Shopify's placeholder for a product with no options; show nothing for it. */
export function variantLabel(v: ShopifyVariant): string {
  return v.title === "Default Title" ? "" : v.title
}

/** The option the picker is titled with ("Design", "Color"); undefined for a one-variant product. */
export function optionName(p: ShopifyProduct): string | undefined {
  return p.options?.find((o) => o.name && o.name !== "Title")?.name
}

export type ProductBadge = { label: "Sold out" | "Preorder" | "New" | "Back" | "Sale"; tone: "paper" | "teal" | "orange" }

/** Marked down: the variant a shopper gets has a compare-at price above its price. */
export function isOnSale(p: ShopifyProduct): boolean {
  const v = defaultVariant(p)
  return !!v?.compareAtPrice && parseFloat(v.compareAtPrice.amount) > parseFloat(v.price.amount)
}

/** The one badge a tile or page shows, by priority: sold out, then preorder, then new, then back. */
export function productBadge(p: ShopifyProduct): ProductBadge | null {
  if (!p.availableForSale) return { label: "Sold out", tone: "paper" }
  if (isPreorderProduct(p)) return { label: "Preorder", tone: "teal" }
  if (isNewProduct(p)) return { label: "New", tone: "orange" }
  if (isBackProduct(p)) return { label: "Back", tone: "orange" }
  return null
}

/** Every badge a tile or page shows: the one status badge, then Sale when it is marked
 *  down and can be bought (the January 2027 printables are New and Sale at once, JC 12/27). */
export function productBadges(p: ShopifyProduct): ProductBadge[] {
  const first = productBadge(p)
  const out = first ? [first] : []
  if (p.availableForSale && isOnSale(p)) out.push({ label: "Sale", tone: "teal" })
  return out
}
