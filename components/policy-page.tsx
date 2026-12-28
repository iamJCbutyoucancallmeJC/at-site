import PageEngagementTracker from "@/components/page-engagement-tracker"
import FaqAccordion from "@/components/faq-accordion"
import { HM_FAQ_ITEMS } from "@/lib/happy-mail-content"

// Standalone policy pages (/shipping, /returns), desk-005, 2026-12-27. No new words:
// the body is the store's own policy from Shopify (Settings, Policies; Amy's words), the
// same HTML the product page's "Shipping & returns" panel renders, and the Happy Mail
// questions are the /happy-mail FAQ items, picked by their question text, verbatim.
// The page heading is the panel's own label split in two.

// Plain text of a policy body, for the meta description (Amy's words, cut at 155).
export function policyDescription(html: string): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
  return text.length > 155 ? text.slice(0, 154).trimEnd() + "\u2026" : text
}

export default function PolicyPage({
  page,
  title,
  body,
  faqQuestions,
}: {
  page: string
  title: string
  body: string
  faqQuestions: string[]
}) {
  const faq = faqQuestions
    .map((q) => HM_FAQ_ITEMS.find((item) => item.q === q))
    .filter((item): item is (typeof HM_FAQ_ITEMS)[number] => Boolean(item))

  return (
    <>
      <PageEngagementTracker page={page} />
      <section className="py-16 md:py-20 px-6 md:px-16" style={{ background: "var(--color-paper)" }}>
        <div className="max-w-2xl mx-auto">
          <h1
            className="text-[40px] md:text-[56px] font-bold leading-[1.05] tracking-tight"
            style={{ color: "var(--color-ink)" }}
          >
            {title}
          </h1>
        </div>
      </section>

      <section className="py-12 md:py-16 px-6 md:px-16">
        <div
          className="max-w-2xl mx-auto product-description text-[16px] leading-[1.6]"
          style={{ color: "var(--color-ink)" }}
          dangerouslySetInnerHTML={{ __html: body }}
        />
      </section>

      {faq.length > 0 && (
        <section className="pb-16 md:pb-20 px-6 md:px-16">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-[24px] md:text-[28px] font-bold mb-4" style={{ color: "var(--color-ink)" }}>
              Happy Mail
            </h2>
            <FaqAccordion items={faq} />
          </div>
        </section>
      )}
    </>
  )
}
