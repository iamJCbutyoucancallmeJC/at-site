// POST /api/checkout/paid
//
// Which of this browser's checkouts became orders (t2325, 12/3). The drawer cart
// lives in localStorage and only /thank-you emptied it, but Shopify's checkout ends
// on its own thank-you page and buyers almost never come back through ours (GA4
// 5/29 to 12/3: 8 views of /thank-you against about 1,300 begin_checkout). So paid
// lines stayed in the drawer and checked out again with the buyer's next order:
// #4431 (11/29) carried a second Happy Mail membership left from #2789 (9/28), and
// #1833 (8/7) a second 6-Month.
//
// The browser sends the cart tokens it stashed at each Checkout tap
// (lib/pending-checkout-tokens). For each one the Admin API is asked for an order
// carrying that cart token (orders search `cart_token:`). Shopify writes the
// Storefront cart's token onto the order on every payment path (card, Shop Pay,
// PayPal), so a match means that checkout completed, and its line quantities go
// back so the drawer can take out exactly what was bought. No match means it was
// never paid (still open, abandoned or expired) and the drawer keeps it. The
// Storefront `cart` query can't make this call: it returns null for a paid cart
// and an expired one alike.
//
// Only variant ids and quantities leave this route: no names, amounts or buyer
// details. A caller must already hold the token, which only the buying browser has.

import { NextResponse } from "next/server"
import { adminFetch } from "@/lib/shopify-admin"

// Storefront cart tokens look like "hWNHMdy0atst4QQatlGEdssk" (all 782 web orders
// since launch carry one of that shape). Checked here because each one is put into
// an Admin search string.
const TOKEN = /^[A-Za-z0-9]{8,64}$/

// The browser stashes at most 5 tokens, plus the remembered cart's (normally one of them).
const MAX_TOKENS = 6

type OrderLines = { lineItems: { nodes: { quantity: number; variant: { id: string } | null }[] } }

export async function POST(request: Request) {
  const { tokens } = (await request.json().catch(() => ({}))) as { tokens?: unknown }
  const list = Array.isArray(tokens)
    ? [...new Set(tokens.filter((t): t is string => typeof t === "string" && TOKEN.test(t)))].slice(-MAX_TOKENS)
    : []
  if (!list.length) return NextResponse.json({ paid: [] })

  try {
    // One aliased search per token: the Admin Order type has no cart-token field,
    // so a single OR search could not say which token an order came from.
    const query = `
      query PaidCheckouts(${list.map((_, i) => `$q${i}: String!`).join(", ")}) {
        ${list
          .map((_, i) => `t${i}: orders(first: 1, query: $q${i}) { nodes { lineItems(first: 50) { nodes { quantity variant { id } } } } }`)
          .join("\n")}
      }
    `
    const variables = Object.fromEntries(list.map((t, i) => [`q${i}`, `cart_token:${t}`]))
    const data = await adminFetch<Record<string, { nodes: OrderLines[] }>>(query, variables)

    const paid = list.flatMap((token, i) => {
      const order = data[`t${i}`]?.nodes[0]
      if (!order) return []
      const lines = order.lineItems.nodes
        .filter((l) => l.variant)
        .map((l) => ({ variantId: l.variant!.id, quantity: l.quantity }))
      return [{ token, lines }]
    })
    return NextResponse.json({ paid })
  } catch (err) {
    // The drawer treats a failed check as "nothing paid" and asks again next visit.
    console.error("[checkout paid]", err)
    return NextResponse.json({ error: "Check unavailable" }, { status: 502 })
  }
}
