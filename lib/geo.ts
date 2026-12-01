// Geo detection for market-aware Shopify PRICING CONTEXT.
//
// Reads the visitor's country from the Vercel-provided `x-vercel-ip-country` header in Server
// Components and passes it to Shopify via @inContext so prices localize (CA$, AU$, £). Falls back
// to "US" if missing (local dev, non-Vercel hosts, or visitors Vercel couldn't geolocate) -- a
// missing header is harmless: the storefront shows USD base prices and Shopify checkout still
// localizes at the cart step.
//
// 2026-05-29: the `?country=` query-param override and all geo-based ROUTING (symmetric
// US<->intl PDP redirects, the /happy-mail redirect) were removed. Country now only colors
// pricing; it never changes which page/product a visitor lands on. The fragile launch-eve
// behavior lived in the routing, not here.

import { headers } from "next/headers"

// Countries whose Shopify market carries the shop catalog. Anything else -> US (base-currency)
// context. US is market "United States"; the rest are market "International" (handle
// international-ihm), which since the 2026-11-28 shop opening holds CA, AU, GB, MX, NZ, JP, SG,
// HK (vault t2113, t2312). Its catalog shows the same products in each, in local currency
// (Mexico in USD: pesos are not an enabled currency). Keep this list equal to that market.
const SUPPORTED_COUNTRIES = new Set(["US", "CA", "AU", "GB", "MX", "NZ", "JP", "SG", "HK"])

export async function getVisitorCountry(): Promise<string> {
  const h = await headers()
  const country = h.get("x-vercel-ip-country")?.toUpperCase()
  if (country && SUPPORTED_COUNTRIES.has(country)) return country

  // Default to US (unsupported region or local dev).
  return "US"
}

export function isInternational(country: string): boolean {
  return country !== "US" && SUPPORTED_COUNTRIES.has(country)
}

// International Happy Mail countries: every country in the IHM delivery zone (19, read
// 2026-12-01). Two markets hold them. Market "International" (shop catalog plus Happy Mail):
// CA, AU, GB, MX, NZ, JP, SG, HK, all also in SUPPORTED_COUNTRIES above. Market
// "International Happy Mail" (handle international-hm-only), whose catalog holds ONLY the IHM
// product (JC ruled Happy Mail only, 11/16): IL, CH, IE, NL, FR, BE, AT, SE, DK, FI, NO. Those
// 11 are deliberately NOT in SUPPORTED_COUNTRIES: the home page and shop grid read the catalog
// for the visitor's country, and an IHM-only catalog would show a one-product shop and a
// not-found page on every shop item. Only the IHM page reads this list, so for those 11 only
// that page shows the local price. History: CA, AU, GB 6/1; 13 more 11/19 (t2196) and MX the
// same day; MX, NZ, JP moved to "International" with the 11/28 shop opening (t2113); SG, HK
// added 11/30 (t2309). Germany is held (USPS 11/13 notice).
// Runbook: vault A5 Job/Linslow/Clients/Amy Tangerine/Happy Mail/ihm-expansion-runbook.md.
export const IHM_COUNTRIES = new Set([
  "CA", "AU", "GB", "MX", "NZ", "JP", "SG", "HK",
  "IL", "CH", "IE", "NL", "FR", "BE", "AT", "SE", "DK", "FI", "NO",
])

export async function getIhmVisitorCountry(): Promise<string> {
  const h = await headers()
  const country = h.get("x-vercel-ip-country")?.toUpperCase()
  if (country && IHM_COUNTRIES.has(country)) return country
  return "US"
}
