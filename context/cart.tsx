"use client"

import React, { createContext, useContext, useEffect, useReducer, useRef, useState } from "react"
import { trackEvent, trackAdEvent, type GA4Item } from "@/lib/analytics"
import { readOpenCheckoutTokens, forgetPaidCheckoutTokens } from "@/lib/pending-checkout-tokens"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CartItem = {
  variantId: string
  productHandle: string
  title: string
  price: string        // formatted, e.g. "$16.00"
  priceAmount: number  // numeric for totals
  imageUrl: string
  quantity: number
  sellingPlanId?: string  // set for subscription products
}

type CartState = {
  items: CartItem[]
  isOpen: boolean
}

type PaidLine = { variantId: string; quantity: number }
type PaidCheckout = { token: string; lines: PaidLine[] }

type CartAction =
  | { type: "ADD_ITEM"; item: Omit<CartItem, "quantity"> }
  | { type: "REMOVE_ITEM"; variantId: string }
  | { type: "UPDATE_QTY"; variantId: string; quantity: number }
  | { type: "OPEN" }
  | { type: "CLOSE" }
  | { type: "HYDRATE"; items: CartItem[] }
  | { type: "REMOVE_PAID"; lines: PaidLine[] }
  | { type: "CLEAR" }

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: string
  isOpen: boolean
  /** False until the localStorage read has finished. Adds are unsafe before this. */
  hydrated: boolean
  /** meta.source_section names the surface that added (shop-grid, new-arrivals, pdp) for GA4. */
  addItem: (item: Omit<CartItem, "quantity">, meta?: { source_section?: string }) => void
  removeItem: (variantId: string) => void
  updateQty: (variantId: string, quantity: number) => void
  openCart: () => void
  closeCart: () => void
  clearCart: () => void
  /** Resolves true if a paid-checkout check still out at the call took lines out of the drawer. */
  waitForPaidCheck: () => Promise<boolean>
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.variantId === action.item.variantId)
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.variantId === action.item.variantId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.item, quantity: 1 }],
      }
    }
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((i) => i.variantId !== action.variantId),
      }
    case "UPDATE_QTY":
      if (action.quantity < 1) {
        return {
          ...state,
          items: state.items.filter((i) => i.variantId !== action.variantId),
        }
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.variantId === action.variantId ? { ...i, quantity: action.quantity } : i
        ),
      }
    case "OPEN":
      return { ...state, isOpen: true }
    case "CLOSE":
      return { ...state, isOpen: false }
    case "HYDRATE": {
      // Merge, never replace. An item added between mount and the hydrate effect
      // (the hydration window) would otherwise be silently clobbered by the stored
      // cart: the drawer opens, the item is gone, and nothing errors. That is the
      // failure the checkout canary caught on 2026-08-27/28.
      if (state.items.length === 0) return { ...state, items: action.items }
      const merged = [...action.items]
      for (const live of state.items) {
        const at = merged.findIndex((m) => m.variantId === live.variantId)
        if (at === -1) merged.push(live)
        else merged[at] = { ...merged[at], quantity: merged[at].quantity + live.quantity }
      }
      return { ...state, items: merged }
    }
    case "REMOVE_PAID": {
      // Take out what an order bought, quantity by quantity. A line added or topped
      // up after the Checkout tap keeps whatever the order didn't cover (t2325).
      const paid = new Map<string, number>()
      for (const l of action.lines) paid.set(l.variantId, (paid.get(l.variantId) ?? 0) + l.quantity)
      return {
        ...state,
        items: state.items
          .map((i) => (paid.has(i.variantId) ? { ...i, quantity: i.quantity - paid.get(i.variantId)! } : i))
          .filter((i) => i.quantity > 0),
      }
    }
    case "CLEAR":
      return { ...state, items: [] }
    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "at-cart"

// Ask the server which of these checkout tokens became orders. Any failure reads as
// "nothing paid": the lines stay and the next visit asks again. Time-boxed so a
// Checkout tap waiting on it is never held for long.
async function findPaidCheckouts(tokens: string[]): Promise<PaidCheckout[]> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 5000)
  try {
    const res = await fetch("/api/checkout/paid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tokens }),
      signal: ctrl.signal,
    })
    if (!res.ok) return []
    const { paid } = (await res.json()) as { paid?: PaidCheckout[] }
    if (!Array.isArray(paid)) return []
    return paid
      .filter((p) => typeof p?.token === "string" && Array.isArray(p.lines))
      .map((p) => ({
        token: p.token,
        lines: p.lines.filter((l) => typeof l?.variantId === "string" && Number.isInteger(l.quantity) && l.quantity > 0),
      }))
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], isOpen: false })
  const [hydrated, setHydrated] = useState(false)
  const paidCheck = useRef<Promise<boolean> | null>(null)

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const items = JSON.parse(stored) as CartItem[]
        if (Array.isArray(items)) dispatch({ type: "HYDRATE", items })
      }
    } catch {
      // ignore parse errors
    }
    setHydrated(true)
  }, [])

  // Persist to localStorage on change
  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
  }, [state.items, hydrated])

  // Paid-checkout check (t2325, 12/3). Only /thank-you emptied this cart, and
  // Shopify's checkout ends on its own thank-you page: GA4 counted 8 views of ours
  // against about 1,300 checkout starts (5/29 to 12/3). So a buyer's paid lines
  // stayed here and went through again with her next order (#4431 11/29, #1833
  // 8/7). Once the stored cart is loaded, on a back-button restore, and when the
  // tab comes back into view, ask which of this browser's checkout taps became
  // orders (app/api/checkout/paid) and take out exactly what those orders bought.
  // A cart that was never paid keeps every line, and so does anything added since.
  useEffect(() => {
    if (!hydrated) return
    let lastRun = 0

    function check() {
      if (paidCheck.current) return
      const tokens = readOpenCheckoutTokens()
      if (!tokens.length) return
      lastRun = Date.now()
      paidCheck.current = findPaidCheckouts(tokens)
        .then((paid) => {
          if (!paid.length) return false
          const lines = paid.flatMap((p) => p.lines)
          dispatch({ type: "REMOVE_PAID", lines })
          forgetPaidCheckoutTokens(paid.map((p) => p.token))
          trackEvent("cart_paid_lines_removed", {
            checkouts: paid.length,
            quantity: lines.reduce((sum, l) => sum + l.quantity, 0),
          })
          return true
        })
        .catch(() => false)
        .finally(() => {
          paidCheck.current = null
        })
    }

    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted) check()
    }
    // A tab left open while the buyer paid in another one. At most every 30s, so
    // flipping between tabs doesn't send a request each time.
    function onVisible() {
      if (document.visibilityState === "visible" && Date.now() - lastRun > 30_000) check()
    }

    check()
    window.addEventListener("pageshow", onPageShow)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.removeEventListener("pageshow", onPageShow)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [hydrated])

  function waitForPaidCheck(): Promise<boolean> {
    return paidCheck.current ?? Promise.resolve(false)
  }

  const count = state.items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotalAmount = state.items.reduce((sum, i) => sum + i.priceAmount * i.quantity, 0)
  const subtotal = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(subtotalAmount)

  function addItem(item: Omit<CartItem, "quantity">, meta?: { source_section?: string }) {
    dispatch({ type: "ADD_ITEM", item })
    dispatch({ type: "OPEN" })
    // GA4 standard ecommerce shape (items[] + value + currency) so native
    // funnel/Monetization reports populate; the legacy product_name/variant_id
    // params are kept for back-compat with existing reports. Currency is USD
    // client-side; the authoritative per-order revenue is the server-side
    // `purchase` event (orders/create webhook), which reads the real currency.
    // See t687. source_section (Phase 2, 2026-11-10) says which surface added,
    // so grid adds and product-page adds can be told apart in the before/after.
    const addedItems: GA4Item[] = [
      {
        item_id: item.variantId,
        item_name: item.title,
        price: item.priceAmount,
        quantity: 1,
        ...(item.sellingPlanId ? { item_variant: "subscription" } : {}),
      },
    ]
    trackEvent("add_to_cart", {
      product_name: item.title,
      variant_id: item.variantId,
      product_handle: item.productHandle,
      ...(meta?.source_section ? { source_section: meta.source_section } : {}),
      currency: "USD",
      value: item.priceAmount,
      items: addedItems,
    })
    // Meta AddToCart + Pinterest addtocart (no-op until a pixel id is set).
    trackAdEvent("AddToCart", { value: item.priceAmount, currency: "USD", items: addedItems })
  }

  function removeItem(variantId: string) {
    dispatch({ type: "REMOVE_ITEM", variantId })
  }

  function updateQty(variantId: string, quantity: number) {
    dispatch({ type: "UPDATE_QTY", variantId, quantity })
  }

  function openCart() {
    dispatch({ type: "OPEN" })
  }

  function closeCart() {
    dispatch({ type: "CLOSE" })
  }

  function clearCart() {
    dispatch({ type: "CLEAR" })
    // Belt-and-suspenders: directly clear localStorage in case the caller
    // navigates away before the persist effect fires. Note: if the effect
    // DOES fire it wins, re-writing the key as "[]" — an empty cart either
    // way, so the difference is only whether the key exists.
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <CartContext.Provider
      value={{ items: state.items, count, subtotal, isOpen: state.isOpen, hydrated, addItem, removeItem, updateQty, openCart, closeCart, clearCart, waitForPaidCheck }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside CartProvider")
  return ctx
}
