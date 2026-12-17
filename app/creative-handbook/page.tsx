// /creative-handbook : Amy and Jamie Waters' free class "The Creative Handbook"
// (t2499), free for a newsletter signup. Replaces the free Kajabi offer
// (amytangerineworkshops.com/store/cMkTzFxC) and is where the brush lettering
// post's "free Creative Handbook" now points. The class itself is
// /classes/creative-handbook (lib/classes `free`). Indexable, in app/sitemap.ts,
// off the nav; the footer skips its own capture block here.

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import FreeClassLanding from "@/components/class/free-class-landing"
import { getClass } from "@/lib/classes"

export const metadata: Metadata = {
  title: "The Creative Handbook, a free class | Amy Tangerine",
  description:
    "Amy Tan and Jamie Waters' five practices for creative blocks, motivation and confidence: a workbook, five short videos and a page to print for each. Free when you join Amy's newsletter.",
}

export default function CreativeHandbookPage() {
  const c = getClass("creative-handbook")
  if (!c) notFound()
  return (
    <main className="max-w-4xl mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-24">
      <PageEngagementTracker page="creative-handbook" />
      <FreeClassLanding c={c} />
    </main>
  )
}
