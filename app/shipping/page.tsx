import type { Metadata } from "next"
import { getShopPolicies } from "@/lib/shopify"
import { SHIPPING_POLICY_FALLBACK } from "@/lib/shop-copy"
import PolicyPage, { policyDescription } from "@/components/policy-page"

// The store's shipping policy as its own page (desk-005, 2026-12-27). Body from Shopify,
// as on the product page; see components/policy-page.tsx.
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const { shipping } = await getShopPolicies()
  return {
    title: "Shipping | Amy Tangerine",
    description: policyDescription(shipping ?? SHIPPING_POLICY_FALLBACK),
    alternates: { canonical: "/shipping" },
  }
}

export default async function ShippingPage() {
  const { shipping } = await getShopPolicies()
  return (
    <PolicyPage
      page="shipping"
      title="Shipping"
      body={shipping ?? SHIPPING_POLICY_FALLBACK}
      faqQuestions={["When does it ship?", "What if my mail doesn't arrive?", "Do you ship internationally?"]}
    />
  )
}
