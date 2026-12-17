// /free-guide : Amy's free guide "Lift Your Creative Spirits" (t2499), free for a
// newsletter signup. Replaces amytangerineworkshops.com/free-guide on Kajabi, the
// link in Amy's Linktree and on her YouTube About page. Same path on purpose, so
// the new address is the old one on her own domain. The guide itself is the free
// class at /classes/lift-your-creative-spirits (lib/classes `free`). Indexable,
// in app/sitemap.ts, off the nav; the footer skips its own capture block here.

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import FreeClassLanding from "@/components/class/free-class-landing"
import { getClass } from "@/lib/classes"

export const metadata: Metadata = {
  title: "Lift Your Creative Spirits, a free guide | Amy Tangerine",
  description:
    "Amy's free guide: 5 bold acts of creativity you can do right now, with journaling and creative prompts and printables. Free when you join her newsletter.",
  alternates: { canonical: "/free-guide" },
  // Linktree and every share preview read og:title; without this block the link
  // titled itself "Amy Tangerine" from the site default (12/17).
  openGraph: {
    title: "Lift Your Creative Spirits, a free guide from Amy Tangerine",
    description: "5 bold acts of creativity you can do right now, with journaling and creative prompts and printables.",
    url: "/free-guide",
    siteName: "Amy Tangerine",
    type: "website",
    images: [{ url: "/classes/lift-your-creative-spirits-cover.jpg", width: 700, height: 906, alt: "Cover of Amy Tangerine's Lift Your Creative Spirits guide" }],
  },
}

export default function FreeGuidePage() {
  const c = getClass("lift-your-creative-spirits")
  if (!c) notFound()
  return (
    <main className="max-w-4xl mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-24">
      <PageEngagementTracker page="free-guide" />
      <FreeClassLanding c={c} />
    </main>
  )
}
