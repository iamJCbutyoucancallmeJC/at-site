// POST /api/checkout/cart
// Creates a Shopify cart from the client-side cart items and returns checkoutUrl.
// Embeds the Shopify cart ID in the return_to URL so /thank-you can
// discriminate "real completion" from "direct nav" and only clear the local
// cart on the former. See t621 (FNF Heidi 2026-05-24 cart-doesn't-clear bug).

import { NextResponse } from "next/server"
import { createCart, addToCart, extractCartToken, replaceCartLines } from "@/lib/shopify"
import { hmIsClosed, hmCapVariantGids } from "@/lib/happy-mail-content"
import { GIFT_VARIANT } from "@/lib/gift"
import { adClickAttributes } from "@/lib/ad-conversions"

const RETURN_BASE = "https://amytangerine.com/thank-you"

export async function POST(request: Request) {
  try {
    const { items, gaClientId, reuseCartId, adClickIds } = await request.json() as {
      items: { variantId: string; quantity: number; sellingPlanId?: string }[]
      gaClientId?: string
      // The Shopify cart this browser's last Checkout tap made, if any.
      reuseCartId?: string
      adClickIds?: unknown
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items" }, { status: 400 })
    }

    if (items.some((item) => item.variantId === GIFT_VARIANT)) {
      return NextResponse.json({ error: "Please order Happy Mail gifts at /gift so your recipient gets their redemption email." }, { status: 400 })
    }

    // October 2026 cap (t1702): a Happy Mail subscription already sitting in the
    // cart drawer must not check out while closed. The page hides the buttons; this
    // is the backstop for carts filled before the flip (and for cached pages).
    if (hmIsClosed()) {
      const capped = hmCapVariantGids()
      const blocked = items.find((it) => it.sellingPlanId && capped.has(it.variantId))
      if (blocked) {
        return NextResponse.json(
          { closed: true, error: "October Happy Mail is full. Remove it from your cart to check out, or join the waitlist at /happy-mail." },
          { status: 409 },
        )
      }
    }

    // Attach the GA client_id as a cart attribute so it rides through every
    // checkout path onto the order, where the orders/create webhook reads it to
    // fire the server-side GA4 purchase event in the right session (t687).
    // Plus the ad click ids (_fbp/_fbc/_epik) for the server-side ad Purchase
    // (lib/ad-conversions.ts, docs/ad-tracking.md).
    const attributes = [
      ...(gaClientId && /^\d+\.\d+$/.test(gaClientId) ? [{ key: "_ga_client_id", value: gaClientId }] : []),
      ...adClickAttributes(adClickIds),
    ]

    // A second tap on Checkout (back from Shopify, changed the cart, tapped again)
    // reuses the first tap's cart so only one Shopify checkout exists per buyer.
    // A new cart per tap left the first checkout open and Shopify's reminder email
    // chased it after the order was paid (11/28, #4344 then duplicate #4422).
    // replaceCartLines returns null for a paid, expired or unreadable cart. A
    // reused cart keeps the attributes (GA client id, ad click ids, arrival) its
    // first tap stamped.
    const reusable = typeof reuseCartId === "string" && /^gid:\/\/shopify\/Cart\/[\w-]+\?key=[\w-]+$/.test(reuseCartId)
    let updated = reusable ? await replaceCartLines(reuseCartId, items) : null
    if (!updated) {
      updated = await createCart(attributes)
      for (const item of items) {
        updated = await addToCart(updated.id, item.variantId, item.quantity, item.sellingPlanId)
      }
    }

    const cartToken = extractCartToken(updated.id)
    if (!cartToken) {
      // An empty token means the Cart gid shape changed and extractCartToken
      // no longer matches — checkout still works, but /thank-you can't verify
      // the round-trip so carts silently stop clearing. Make it diagnosable.
      console.warn("[cart checkout] empty cart token extracted from gid:", updated.id)
    }
    const returnUrl = cartToken ? `${RETURN_BASE}?cart_id=${cartToken}` : RETURN_BASE

    const checkoutUrl = updated.checkoutUrl.includes("?")
      ? `${updated.checkoutUrl}&return_to=${encodeURIComponent(returnUrl)}`
      : `${updated.checkoutUrl}?return_to=${encodeURIComponent(returnUrl)}`

    return NextResponse.json({ checkoutUrl, cartToken, cartId: updated.id })
  } catch (err) {
    console.error("[cart checkout]", err)
    return NextResponse.json({ error: "Checkout unavailable" }, { status: 500 })
  }
}
