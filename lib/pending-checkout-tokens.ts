// Pending checkout cart tokens, stashed in localStorage when a checkout is
// initiated so /thank-you can verify the round-trip and only clear the local
// cart on a real completion. See t621 (FNF Heidi 2026-05-24). Since t2325 the
// cart provider also sends them to /api/checkout/paid on each visit, because
// most buyers finish on Shopify's thank-you page and never reach ours.
//
// Stored as a JSON array (not a single string) because a shopper can start
// checkout in two tabs: with one slot, Tab B's token overwrites Tab A's, and
// completing Tab A's order lands on /thank-you with a token that no longer
// matches, so the cart never clears. Matching against a small set fixes the
// last-writer-wins race. See t646.

const STORAGE_KEY = "at-cart-pending-token"

// Cap the stash so an abandoned-checkout habit can't grow it unbounded.
// FIFO: oldest token drops first — 5 concurrent pending checkouts is already
// far beyond real usage.
const MAX_TOKENS = 5

// Read the stashed tokens, tolerating both shapes: the current JSON array and
// the pre-t646 single raw string (tokens are hex-ish and never start with
// "["). Returns [] on missing/unreadable values.
function readTokens(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    if (raw.startsWith("[")) {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((t) => typeof t === "string") : []
    }
    // Legacy single-string value from before the multi-tab fix.
    return [raw]
  } catch {
    return []
  }
}

function writeTokens(tokens: string[]) {
  try {
    if (tokens.length === 0) {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
    }
  } catch {
    // ignore (private mode / storage full) — worst case the cart doesn't
    // auto-clear on /thank-you, same as before the stash existed
  }
}

// Stash a token when initiating checkout. Dedupes (retrying the same checkout
// re-sends the same token) and keeps at most MAX_TOKENS, dropping oldest.
export function stashPendingCartToken(token: string) {
  const tokens = readTokens().filter((t) => t !== token)
  tokens.push(token)
  writeTokens(tokens.slice(-MAX_TOKENS))
}

// Called from /thank-you: returns true if cartId matches a stashed token and
// removes JUST that token, leaving other tabs' pending checkouts intact.
export function consumePendingCartToken(cartId: string): boolean {
  const tokens = readTokens()
  if (!tokens.includes(cartId)) return false
  writeTokens(tokens.filter((t) => t !== cartId))
  return true
}

// The Shopify cart the last Checkout tap made (full gid, with its key). Sent
// back on the next tap so the server reuses that cart instead of making a
// second one, which is what left a paid buyer with an open checkout and a
// reminder email on 11/28 (#4344, then duplicate #4422). Forgotten on
// /thank-you or when the paid check finds its order; a paid or expired cart is
// also refused server-side.
const LAST_CART_KEY = "at-cart-shopify-id"

export function readLastShopifyCartId(): string | undefined {
  try {
    return localStorage.getItem(LAST_CART_KEY) || undefined
  } catch {
    return undefined
  }
}

export function rememberShopifyCartId(cartId: string) {
  try {
    localStorage.setItem(LAST_CART_KEY, cartId)
  } catch {
    // ignore: worst case the next tap makes a new cart, as before
  }
}

export function forgetShopifyCartId() {
  try {
    localStorage.removeItem(LAST_CART_KEY)
  } catch {
    // ignore
  }
}

function tokenOf(cartId: string): string {
  const m = cartId.match(/\/Cart\/([^?]+)/)
  return m ? m[1] : ""
}

// Every checkout this browser started and hasn't seen finish: the stashed tokens
// plus the remembered cart's (normally the same token). The cart provider asks
// /api/checkout/paid which of them became orders, because buyers rarely come
// back through /thank-you (t2325).
export function readOpenCheckoutTokens(): string[] {
  const tokens = readTokens()
  const last = readLastShopifyCartId()
  const lastToken = last ? tokenOf(last) : ""
  if (lastToken && !tokens.includes(lastToken)) tokens.push(lastToken)
  return tokens
}

// Drop the tokens whose checkouts became orders, and the remembered cart if it was
// one of them (Shopify won't reuse a paid cart anyway).
export function forgetPaidCheckoutTokens(paid: string[]) {
  if (!paid.length) return
  writeTokens(readTokens().filter((t) => !paid.includes(t)))
  const last = readLastShopifyCartId()
  if (last && paid.includes(tokenOf(last))) forgetShopifyCartId()
}
