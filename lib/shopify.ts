/**
 * Shopify Storefront API client
 *
 * Requires env vars:
 *   SHOPIFY_STORE_DOMAIN       e.g. "amy-tangerine.myshopify.com"
 *   SHOPIFY_STOREFRONT_TOKEN   Storefront API public access token
 *
 * Storefront API version: 2025-01
 */

import { arrivalAttributes } from "@/lib/arrival"

const SHOPIFY_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN!
const SHOPIFY_TOKEN = process.env.SHOPIFY_STOREFRONT_TOKEN!
const API_VERSION = "2025-01"
const ENDPOINT = `https://${SHOPIFY_DOMAIN}/api/${API_VERSION}/graphql.json`

// ---------------------------------------------------------------------------
// Core fetcher
// ---------------------------------------------------------------------------

async function shopifyFetch<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
    // No fetch-level cache. Every page that reads product data is `dynamic =
    // "force-dynamic"` and country-aware, so a 60s ISR cache here bought nothing --
    // it only created a stale window. During that window a product (re)published,
    // retagged, or market-rescoped in Shopify kept serving the stale cached response;
    // when the cached response was `null` the PDP 404'd a product that was actually
    // live (transient PDP 404 bug, t421). Read fresh per request instead. (2026-06-17)
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Shopify fetch failed: ${res.status} ${res.statusText}`)
  }

  const json = await res.json()

  if (json.errors) {
    throw new Error(`Shopify GraphQL error: ${JSON.stringify(json.errors)}`)
  }

  return json.data as T
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ShopifyImage = {
  url: string
  altText: string | null
  width: number
  height: number
}

export type ShopifyPrice = {
  amount: string
  currencyCode: string
}

export type ShopifyVariant = {
  id: string
  title: string
  sku?: string | null
  availableForSale: boolean
  // True when the variant is out of stock but still sells (inventory policy
  // "continue"): a preorder. Design finish Phase 2 (2026-11-10) reads it for the
  // Preorder badge, the button label and the shipping line; the 11/13 shop update
  // lists Stationery Lover and the grab bag this way. Optional so older fixtures
  // and the Admin mapper's derivation stay valid.
  currentlyNotInStock?: boolean
  price: ShopifyPrice
  compareAtPrice: ShopifyPrice | null
}

export type ShopifyProduct = {
  id: string
  handle: string
  title: string
  description: string
  descriptionHtml: string
  availableForSale: boolean
  // Phase 2: the /shop "Newest" sort reads createdAt; the product page's option
  // picker is titled from options[0].name ("Design", "Color"; "Title" when there
  // is only the default variant).
  createdAt?: string
  options?: { name: string }[]
  priceRange: {
    minVariantPrice: ShopifyPrice
    maxVariantPrice: ShopifyPrice
  }
  images: { nodes: ShopifyImage[] }
  variants: { nodes: ShopifyVariant[] }
  tags: string[]
  productType: string
  collections: { nodes: { handle: string; title: string }[] }
}

// The store's own policy copy (Settings -> Policies in Shopify, Amy's words). The
// product page's Shipping & returns panel renders these so the site never carries
// a second copy of a policy that can drift. Null when a policy is not set.
export type ShopPolicies = {
  shipping: string | null
  refund: string | null
}

export type ShopifyCart = {
  id: string
  checkoutUrl: string
  lines: {
    nodes: {
      id: string
      quantity: number
      merchandise: {
        id: string
        title: string
        product: Pick<ShopifyProduct, "title" | "handle" | "images">
        price: ShopifyPrice
      }
    }[]
  }
  cost: {
    subtotalAmount: ShopifyPrice
    totalAmount: ShopifyPrice
  }
  // Discount codes the cart carries. `applicable: false` means Shopify rejected
  // the code (typo, inactive, expired, or out of its scheduled window) — the
  // event checkout route checks this so an unredeemable code can't silently
  // sell at full price. See applyDiscountCode + /api/checkout/paperworld.
  discountCodes: { code: string; applicable: boolean }[]
}

// ---------------------------------------------------------------------------
// Fragments
// ---------------------------------------------------------------------------

const IMAGE_FRAGMENT = `
  fragment ImageFragment on Image {
    url
    altText
    width
    height
  }
`

const PRICE_FRAGMENT = `
  fragment PriceFragment on MoneyV2 {
    amount
    currencyCode
  }
`

const VARIANT_FRAGMENT = `
  fragment VariantFragment on ProductVariant {
    id
    title
    sku
    availableForSale
    currentlyNotInStock
    price { ...PriceFragment }
    compareAtPrice { ...PriceFragment }
  }
`

const PRODUCT_FRAGMENT = `
  fragment ProductFragment on Product {
    id
    handle
    title
    description
    descriptionHtml
    availableForSale
    createdAt
    options { name }
    tags
    productType
    priceRange {
      minVariantPrice { ...PriceFragment }
      maxVariantPrice { ...PriceFragment }
    }
    images(first: 10) {
      nodes { ...ImageFragment }
    }
    variants(first: 20) {
      nodes { ...VariantFragment }
    }
    collections(first: 5) {
      nodes { handle title }
    }
  }
`

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

// Build a country-aware @inContext directive. Returns `($country: CountryCode!)` and
// `@inContext(country: $country)` strings to splice into a query operation. When
// country is undefined, both are empty strings (default-market behavior preserved).
function inContextDirective(country?: string): { params: string; directive: string; vars: Record<string, unknown> } {
  if (!country) return { params: "", directive: "", vars: {} }
  return {
    params: "($country: CountryCode!",
    directive: " @inContext(country: $country)",
    vars: { country },
  }
}

export async function getAllProducts(country?: string): Promise<ShopifyProduct[]> {
  const ctx = inContextDirective(country)
  const opParams = ctx.params ? `${ctx.params})` : ""
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${VARIANT_FRAGMENT}
    ${PRODUCT_FRAGMENT}

    query GetAllProducts${opParams}${ctx.directive} {
      products(first: 100, sortKey: TITLE) {
        nodes { ...ProductFragment }
      }
    }
  `

  const data = await shopifyFetch<{ products: { nodes: ShopifyProduct[] } }>(query, ctx.vars)
  // Gift products must always go through /gift's required recipient form, and
  // classes (productType "Class", lib/classes.ts) sell from their own pages, not
  // the grids: a class in the shop grid would check out without its sales page.
  return data.products.nodes.filter((p) => !p.tags.includes("Recharge Gift Product") && p.productType !== "Class")
}

export async function getProductByHandle(handle: string, country?: string): Promise<ShopifyProduct | null> {
  const ctx = inContextDirective(country)
  const opParams = ctx.params ? `${ctx.params}, $handle: String!)` : "($handle: String!)"
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${VARIANT_FRAGMENT}
    ${PRODUCT_FRAGMENT}

    query GetProduct${opParams}${ctx.directive} {
      productByHandle(handle: $handle) {
        ...ProductFragment
      }
    }
  `

  const data = await shopifyFetch<{ productByHandle: ShopifyProduct | null }>(query, { handle, ...ctx.vars })
  return data.productByHandle
}

export async function getProductsByCollection(collectionHandle: string, country?: string): Promise<ShopifyProduct[]> {
  const ctx = inContextDirective(country)
  const opParams = ctx.params ? `${ctx.params}, $handle: String!)` : "($handle: String!)"
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${VARIANT_FRAGMENT}
    ${PRODUCT_FRAGMENT}

    query GetCollection${opParams}${ctx.directive} {
      collection(handle: $handle) {
        products(first: 100) {
          nodes { ...ProductFragment }
        }
      }
    }
  `

  const data = await shopifyFetch<{ collection: { products: { nodes: ShopifyProduct[] } } | null }>(
    query,
    { handle: collectionHandle, ...ctx.vars }
  )
  return data.collection?.products.nodes ?? []
}

// ---------------------------------------------------------------------------
// Shop policies (Phase 2, 2026-11-10)
// ---------------------------------------------------------------------------

export async function getShopPolicies(): Promise<ShopPolicies> {
  const query = `
    query ShopPolicies {
      shop {
        shippingPolicy { body }
        refundPolicy { body }
      }
    }
  `
  try {
    const data = await shopifyFetch<{
      shop: { shippingPolicy: { body: string } | null; refundPolicy: { body: string } | null }
    }>(query)
    return {
      shipping: data.shop.shippingPolicy?.body || null,
      refund: data.shop.refundPolicy?.body || null,
    }
  } catch {
    // The product page still renders with the fallback copy in lib/shop-copy.ts.
    return { shipping: null, refund: null }
  }
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

const CART_FRAGMENT = `
  fragment CartFragment on Cart {
    id
    checkoutUrl
    lines(first: 50) {
      nodes {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            price { ...PriceFragment }
            product {
              title
              handle
              images(first: 1) {
                nodes { ...ImageFragment }
              }
            }
          }
        }
      }
    }
    cost {
      subtotalAmount { ...PriceFragment }
      totalAmount { ...PriceFragment }
    }
    discountCodes {
      code
      applicable
    }
  }
`

// What Shopify would charge for these lines in this country, read off a throwaway cart
// (never handed to a buyer). This is the one way to read a SELLING PLAN's price in a
// market currency with this storefront token: `variant.sellingPlanAllocations` needs the
// `unauthenticated_read_selling_plans` scope, which the token does not carry (checked
// 2026-12-05). A plan with a fixed price policy ($90 for IHM 6-month) is converted by
// Shopify at the market's rate and rounding, so it is NOT 6 x the per-delivery variant
// price (AU: variant 24 x 6 = 144, but the plan line prices at 139). Only the cart tells
// the truth. Lines come back in merchandise order; a line Shopify dropped (a variant not
// sold in that market) is simply absent. Costs ~1 Storefront call; cache per country.
export type PricedLine = { variantId: string; price: ShopifyPrice }

export async function priceLinesInCountry(
  country: string,
  lines: { variantId: string; sellingPlanId?: string }[],
): Promise<PricedLine[]> {
  const query = `
    mutation PriceLines($country: CountryCode!, $input: CartInput!) @inContext(country: $country) {
      cartCreate(input: $input) {
        cart {
          lines(first: 10) {
            nodes {
              quantity
              merchandise { ... on ProductVariant { id } }
              cost { totalAmount { amount currencyCode } }
            }
          }
        }
        userErrors { field message }
      }
    }
  `
  type Line = { quantity: number; merchandise: { id: string }; cost: { totalAmount: ShopifyPrice } }
  const data = await shopifyFetch<{ cartCreate: { cart: { lines: { nodes: Line[] } } | null; userErrors: { message: string }[] } }>(query, {
    country,
    input: {
      buyerIdentity: { countryCode: country },
      lines: lines.map((l) => ({
        merchandiseId: l.variantId,
        quantity: 1,
        ...(l.sellingPlanId ? { sellingPlanId: l.sellingPlanId } : {}),
      })),
    },
  })
  const cart = data.cartCreate.cart
  if (!cart || data.cartCreate.userErrors.length) {
    throw new Error(`priceLinesInCountry(${country}): ${data.cartCreate.userErrors.map((e) => e.message).join("; ") || "no cart"}`)
  }
  return cart.lines.nodes
    .filter((l) => l.quantity === 1)
    .map((l) => ({ variantId: l.merchandise.id, price: l.cost.totalAmount }))
}

// Cart attributes ride through every checkout path (Shop Pay, card, etc.) and
// land on the order as note_attributes, where the orders/create webhook reads
// them to fire a server-side GA4 purchase event with the right session. This is
// how we attribute revenue from Shop Pay buyers who never return to /thank-you.
export type CartAttribute = { key: string; value: string }

// `cartAttributes` are cart-level (the ad click ids, lib/ad-conversions.ts); `attributes`
// stay the gift line's properties.
export async function createGiftCart(variantId: string, attributes: CartAttribute[], cartAttributes: CartAttribute[] = []): Promise<ShopifyCart> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}
    mutation GiftCart($input: CartInput!) {
      cartCreate(input: $input) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `
  // Cart level: the ad click ids plus where the visitor first came from
  // (lib/arrival.ts). Caller-supplied keys win on a clash, as in createCart.
  const arrival = (await arrivalAttributes()).filter((x) => !cartAttributes.some((a) => a.key === x.key))
  const cartLevel = [...cartAttributes, ...arrival].filter((a) => a.value)
  const data = await shopifyFetch<{ cartCreate: { cart: ShopifyCart | null; userErrors: { message: string }[] } }>(query, {
    input: { lines: [{ merchandiseId: variantId, quantity: 1, attributes }], attributes: cartLevel },
  })
  if (data.cartCreate.userErrors.length || !data.cartCreate.cart || data.cartCreate.cart.lines.nodes.length !== 1) {
    throw new Error("Gift cart creation failed")
  }
  return data.cartCreate.cart
}

export async function createCart(attributes?: CartAttribute[]): Promise<ShopifyCart> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}

    mutation CreateCart($input: CartInput) {
      cartCreate(input: $input) {
        cart { ...CartFragment }
      }
    }
  `

  // t756 candidate fix (preview-test only; see t755 root-cause): stamp a unique
  // per-checkout nonce attribute on every cart so each checkout is a distinct
  // object. Goal: stop Shop Pay from MERGING a returning recognized buyer's new
  // cart into their still-open prior checkout on an abandon-then-retry (the
  // FNF-H-01 over-charge: drawer 2 items/$43 -> checkout 3 items/$73). CAVEAT:
  // Shop Pay merges on BUYER IDENTITY (device/cookie at the shop.app redirect),
  // not on cart id or cart attributes, so this nonce may NOT defeat the merge.
  // This is the cheapest thing to try first; it must be verified on a Vercel
  // preview against the signed-in abandon-retry repro before any prod deploy. If
  // the merge persists, escalate to not handing signed-in users the accelerated
  // shop.app checkoutUrl for the abandon-retry case (see t756 escalation ladder).
  const nonce: CartAttribute = { key: "_checkout_nonce", value: crypto.randomUUID() }

  // Drop empty-valued attributes; Shopify rejects empty-string attribute values.
  // Where the visitor first came from (lib/arrival.ts), so the order carries its
  // own source. Caller-supplied keys win on a clash.
  const arrival = (await arrivalAttributes()).filter((x) => !(attributes ?? []).some((a) => a.key === x.key))
  const attrs = [...(attributes ?? []), ...arrival, nonce].filter((a) => a.value)
  const input = attrs.length ? { attributes: attrs } : undefined
  if (process.env.NODE_ENV === "development") {
    console.log("[cart] attributes", attrs.filter((x) => x.key !== "_checkout_nonce"))
  }

  const data = await shopifyFetch<{ cartCreate: { cart: ShopifyCart } }>(query, { input })
  return data.cartCreate.cart
}

export async function addToCart(cartId: string, variantId: string, quantity = 1, sellingPlanId?: string): Promise<ShopifyCart> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}

    mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ...CartFragment }
      }
    }
  `

  const line: Record<string, unknown> = { merchandiseId: variantId, quantity }
  if (sellingPlanId) line.sellingPlanId = sellingPlanId

  const data = await shopifyFetch<{ cartLinesAdd: { cart: ShopifyCart } }>(query, {
    cartId,
    lines: [line],
  })
  return data.cartLinesAdd.cart
}

// Make an existing cart hold exactly `items`, so a second tap on Checkout reuses
// the cart (and so the Shopify checkout) the first tap made instead of minting a
// second one. Opening weekend 11/28: every tap built a new cart, the first
// checkout was left open with the buyer's email on it, and Shopify's reminder
// chased it after she had paid (order #4422, a duplicate of #4344). Returns null
// when the cart can't be reused (completed, expired, or any error) so the caller
// falls back to a fresh cart; a reused cart must never block a checkout.
export async function replaceCartLines(
  cartId: string,
  items: { variantId: string; quantity: number; sellingPlanId?: string }[],
): Promise<ShopifyCart | null> {
  try {
    const existing = await getCart(cartId)
    if (!existing) return null

    if (existing.lines.nodes.length) {
      const removeQuery = `
        mutation ClearCartLines($cartId: ID!, $lineIds: [ID!]!) {
          cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
            cart { id }
            userErrors { message }
          }
        }
      `
      const removed = await shopifyFetch<{
        cartLinesRemove: { cart: { id: string } | null; userErrors: { message: string }[] }
      }>(removeQuery, { cartId, lineIds: existing.lines.nodes.map((l) => l.id) })
      if (!removed.cartLinesRemove.cart || removed.cartLinesRemove.userErrors.length) return null
    }

    const addQuery = `
      ${IMAGE_FRAGMENT}
      ${PRICE_FRAGMENT}
      ${CART_FRAGMENT}

      mutation RefillCartLines($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart { ...CartFragment }
          userErrors { message }
        }
      }
    `
    const lines = items.map((i) => ({
      merchandiseId: i.variantId,
      quantity: i.quantity,
      ...(i.sellingPlanId ? { sellingPlanId: i.sellingPlanId } : {}),
    }))
    const added = await shopifyFetch<{
      cartLinesAdd: { cart: ShopifyCart | null; userErrors: { message: string }[] }
    }>(addQuery, { cartId, lines })
    const cart = added.cartLinesAdd.cart
    if (!cart || added.cartLinesAdd.userErrors.length) return null

    // The reused cart must match the drawer exactly, or we hand over a new one.
    const want = new Map<string, number>()
    for (const i of items) want.set(i.variantId, (want.get(i.variantId) ?? 0) + i.quantity)
    const got = new Map<string, number>()
    for (const l of cart.lines.nodes) got.set(l.merchandise.id, (got.get(l.merchandise.id) ?? 0) + l.quantity)
    if (want.size !== got.size) return null
    for (const [id, qty] of want) if (got.get(id) !== qty) return null
    return cart
  } catch (err) {
    console.warn("[cart reuse] falling back to a new cart:", err)
    return null
  }
}

// Apply discount code(s) to a cart (Storefront cartDiscountCodesUpdate). The
// returned cart's `discountCodes[].applicable` tells you whether Shopify
// actually accepted each code — an inactive, expired, or out-of-window code is
// returned with `applicable: false` (NOT an error), so callers must inspect it
// rather than assume success. Used by the event checkout route to auto-apply
// the QR-gated event code before redirecting to Shopify checkout. Passing an
// empty array clears all codes.
export async function applyDiscountCode(cartId: string, discountCodes: string[]): Promise<ShopifyCart> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}

    mutation ApplyDiscount($cartId: ID!, $discountCodes: [String!]!) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `

  const data = await shopifyFetch<{
    cartDiscountCodesUpdate: { cart: ShopifyCart; userErrors: { field: string[]; message: string }[] }
  }>(query, { cartId, discountCodes })

  const { cart, userErrors } = data.cartDiscountCodesUpdate
  if (userErrors?.length) {
    throw new Error(`cartDiscountCodesUpdate: ${userErrors.map((e) => e.message).join("; ")}`)
  }
  return cart
}

export async function getCart(cartId: string): Promise<ShopifyCart | null> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}

    query GetCart($cartId: ID!) {
      cart(id: $cartId) { ...CartFragment }
    }
  `

  const data = await shopifyFetch<{ cart: ShopifyCart | null }>(query, { cartId })
  return data.cart
}

export async function removeFromCart(cartId: string, lineId: string): Promise<ShopifyCart> {
  const query = `
    ${IMAGE_FRAGMENT}
    ${PRICE_FRAGMENT}
    ${CART_FRAGMENT}

    mutation RemoveFromCart($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ...CartFragment }
      }
    }
  `

  const data = await shopifyFetch<{ cartLinesRemove: { cart: ShopifyCart } }>(query, {
    cartId,
    lineIds: [lineId],
  })
  return data.cartLinesRemove.cart
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Lives in lib/money.ts (no env reads) so client components can format a price
// without bundling this module; re-exported here for every existing import.
export { formatMoney as formatPrice } from "@/lib/money"

// Shopify returns cart IDs like "gid://shopify/Cart/<token>?key=<key>".
// Strip to the opaque token, which /thank-you uses to discriminate a real
// checkout completion from a direct nav (so it only clears the local cart on
// the former; see t621). Shared so the cart, Houston, and junklub checkout
// routes all attach cart_id to their return URL consistently.
export function extractCartToken(gid: string): string {
  const m = gid.match(/\/Cart\/([^?]+)/)
  return m ? m[1] : ""
}
