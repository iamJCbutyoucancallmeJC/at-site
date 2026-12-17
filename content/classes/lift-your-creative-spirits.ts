// "Lift Your Creative Spirits" (t2499), Amy's free guide: 5 bold acts of
// creativity you can do right now. Moved from the Kajabi opt-in page
// amytangerineworkshops.com/free-guide (form 350934), which Linktree and the
// YouTube About page link, to amytangerine.com/free-guide behind the newsletter
// signup (kajabi-shutdown-plan.md section 5).
//
// One lesson, one file. The PDF is the one Kajabi's thank-you page served
// (Freebie-Lift_Your_Creative_Spirits_.pdf, 8 pages, 42.7 MB, read 12/16),
// re-saved as 200 dpi page images (3 MB) so it opens quickly on a phone. Same
// pages, same order. The text below is Amy's, from the Kajabi opt-in page.
//
// Server-only: the PDF is served from content/classes/lift-your-creative-spirits/files/
// by the gated files route.

import "server-only"
import type { ClassDay } from "@/content/classes/glimmers"

export const LIFT_YOUR_CREATIVE_SPIRITS_LESSONS: ClassDay[] = [
  {
    day: 1,
    title: "Lift Your Creative Spirits",
    body: [],
    sections: [
      { p: "Need a boost of creativity? Are you feeling unengaged and uninspired creatively?" },
      { p: "The Lift Your Creative Spirits guide is full of actionable steps, journaling and creative prompts and printables to help get your creative juices flowing again." },
      { img: "/classes/lift-your-creative-spirits-cover.jpg", alt: "Lift Your Creative Spirits: 5 bold acts of creativity you can do right now" },
    ],
    files: [{ name: "lift-your-creative-spirits.pdf", label: "Download the guide (PDF, 8 pages)" }],
  },
]
