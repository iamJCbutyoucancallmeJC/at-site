import type { Metadata } from "next"
import { getShopPolicies } from "@/lib/shopify"
import { REFUND_POLICY_FALLBACK } from "@/lib/shop-copy"
import PolicyPage, { policyDescription } from "@/components/policy-page"

// The store's refund policy as its own page (desk-005, 2026-12-27). Body from Shopify,
// as on the product page; see components/policy-page.tsx.
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const { refund } = await getShopPolicies()
  return {
    title: "Returns | Amy Tangerine",
    description: policyDescription(refund ?? REFUND_POLICY_FALLBACK),
    alternates: { canonical: "/returns" },
  }
}

export default async function ReturnsPage() {
  const { refund } = await getShopPolicies()
  return (
    <PolicyPage
      page="returns"
      title="Returns"
      body={refund ?? REFUND_POLICY_FALLBACK}
      faqQuestions={["What's the difference between Monthly and 6-Month?", "How do I cancel?", "Can I skip or cancel a month?"]}
    />
  )
}
