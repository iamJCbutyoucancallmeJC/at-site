// Price formatting with no environment reads, so client components (the product
// card, the buy box) can import it without pulling lib/shopify.ts into the browser
// bundle. lib/shopify.ts re-exports it as formatPrice.

export type Money = { amount: string; currencyCode: string }

export function formatMoney(price: Money): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currencyCode,
  }).format(parseFloat(price.amount))
}

// formatMoney without the cents when there are none: "$90", "AU$144", "£6", "€89.70".
// For headline figures (the 6-month card, the "Save …" badge) where ".00" is noise.
export function formatMoneyWhole(price: Money): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(parseFloat(price.amount))
}
