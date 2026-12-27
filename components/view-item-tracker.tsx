"use client"
// GA4 view_item, once per product page view. Same params and items[] shape as
// add_to_cart (context/cart.tsx addItem), so the two line up in the GA4 funnel.

import { useEffect, useRef } from "react"
import { trackEvent } from "@/lib/analytics"

export default function ViewItemTracker({
  variantId,
  productHandle,
  title,
  priceAmount,
}: {
  variantId: string
  productHandle: string
  title: string
  priceAmount: number
}) {
  const sentFor = useRef<string | null>(null)
  useEffect(() => {
    if (sentFor.current === productHandle) return
    sentFor.current = productHandle
    trackEvent("view_item", {
      product_name: title,
      variant_id: variantId,
      product_handle: productHandle,
      source_section: "pdp",
      currency: "USD",
      value: priceAmount,
      items: [{ item_id: variantId, item_name: title, price: priceAmount, quantity: 1 }],
    })
  }, [variantId, productHandle, title, priceAmount])
  return null
}
