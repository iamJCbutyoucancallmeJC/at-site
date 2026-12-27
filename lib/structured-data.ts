// Product and breadcrumb JSON-LD for the product page, per Google's merchant
// listing docs. Only what the page itself shows: no reviews or ratings (there are
// none on the page) and no return policy (that wording is Amy's to decide).

import type { ShopifyProduct, ShopifyVariant } from "@/lib/shopify"
import { defaultVariant, isPreorderVariant, neverPreorder, shipsFromStudio } from "@/lib/product-state"
import { shopIsPaused } from "@/lib/shop-pause"
import { SITE_URL } from "@/lib/site"

/** The buy box's states in schema.org terms. During the holiday break a thing that
 *  ships has no buy button, so it is OutOfStock until the reopen day; printables stay
 *  InStock. The page renders per request, so this turns over on its own. */
export function offerAvailability(p: ShopifyProduct, v: ShopifyVariant, now: Date = new Date()): string {
  if (!v.availableForSale) return "https://schema.org/OutOfStock"
  if (shipsFromStudio(p) && shopIsPaused(now)) return "https://schema.org/OutOfStock"
  if (!neverPreorder(p) && isPreorderVariant(v)) return "https://schema.org/PreOrder"
  return "https://schema.org/InStock"
}

/** Null when the product has no image or variant: Google requires both an image and
 *  an offer. The offer is the variant the buy box opens on, so the marked-up price is
 *  the price on the page; the other variants have no URL of their own to mark up. */
export function productJsonLd(p: ShopifyProduct, now: Date = new Date()) {
  const variant = defaultVariant(p)
  const images = p.images.nodes.map((i) => i.url)
  if (!variant || images.length === 0) return null
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    image: images,
    ...(p.description ? { description: p.description } : {}),
    ...(variant.sku ? { sku: variant.sku } : {}),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/shop/${p.handle}`,
      price: variant.price.amount,
      priceCurrency: variant.price.currencyCode,
      availability: offerAvailability(p, variant, now),
    },
  }
}

export function productBreadcrumbJsonLd(p: ShopifyProduct) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      { "@type": "ListItem", position: 3, name: p.title, item: `${SITE_URL}/shop/${p.handle}` },
    ],
  }
}

/** JSON for an inline script tag: product copy can never close the tag. */
export function jsonLdString(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029")
}
