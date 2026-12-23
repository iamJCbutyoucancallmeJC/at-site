// /classes : where Amy's classes live now, and the answers for a past student
// (JC 12/17: "a page on Amy Tangerine that has frequently asked questions").
// The classes moved off Kajabi (amytangerineworkshops.com) at the end of 2026;
// each past student gets one note with their link, and this page carries the
// rest so the questions don't all land in help@. It is the target of the
// workshops-domain forward at GoDaddy (t2429) and the link in that note.
//
// Not a sales page: nothing here asks anyone to start a class again. Noindex
// comes from app/classes/layout.tsx. The class tiles list every library class
// that is not a free guide, so a class appears here the day it merges.

import Link from "next/link"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import FaqAccordion from "@/components/faq-accordion"
import { CLASSES, isLibrary } from "@/lib/classes"

export const metadata = {
  title: "Your classes | Amy Tangerine",
  description: "Amy's online classes now live on amytangerine.com. Where to find yours, and how to get your link.",
}

const HELP = "help@amytangerine.com"
const ASK = `mailto:${HELP}?subject=${encodeURIComponent("My class link")}&body=${encodeURIComponent(
  "Hi! Could you send me my class link?\n\nThe class: \nThe email I used on the old class site: \n",
)}`

const FAQ = [
  {
    q: "Where is my class now?",
    a: "Right here on amytangerine.com. Every lesson, video and printable came with it, and it's yours for good, just as before. Each student gets their own link: email us and we'll send yours.",
    link: { href: ASK, label: "Email us for your link" },
  },
  {
    q: "How do I get in?",
    a: "Open the link we send you. There's no account to make and no password: the link is your way in. Open it once on each phone or computer you use, and the class stays open there.",
  },
  {
    q: "How do you know it's my class?",
    a: `Write from the email address you used on the old class site and tell us which class. We check it against the class list and send your link, usually within a day.`,
  },
  {
    q: "Does it cost anything?",
    a: "No. You bought the class, so it's still yours. Nothing to pay and nothing to sign up for.",
  },
  {
    q: "What about amytangerineworkshops.com?",
    a: "That was the old class site, and it closed at the end of 2026. Old links to it bring you here.",
  },
  {
    q: "Did my progress and comments come over?",
    a: "The lessons, videos and printables did. The old site's progress checkmarks and comments didn't. Every lesson is open, so you can pick up wherever you like.",
  },
  {
    q: "I bought a class that isn't listed here.",
    a: `Email ${HELP} and tell us which one. We'll sort it out.`,
    link: { href: ASK, label: "Email us" },
  },
  {
    q: "My link says it didn't open the class.",
    a: `Links sometimes break when an email is forwarded or copied. Write to ${HELP} and we'll send you a fresh one.`,
    link: { href: ASK, label: "Email us for a new link" },
  },
]

export default function ClassesHome() {
  // The library classes, plus Glimmers: its 2023 Kajabi students get the 2026 class in
  // the same note (JC 12/17: "Yes, include them").
  const moved = CLASSES.filter((c) => (isLibrary(c) && !c.free) || c.slug === "glimmers")
  return (
    <main className="max-w-3xl mx-auto px-6 pt-16 pb-24">
      <PageEngagementTracker page="classes-help" />
      <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-4" style={{ color: "var(--color-orange-ink)" }}>
        Your classes
      </p>
      <h1 className="text-[32px] md:text-[44px] font-bold leading-tight mb-5" style={{ color: "var(--color-ink)" }}>
        Your class has a new home
      </h1>
      <p className="text-[18px] leading-relaxed mb-8 max-w-2xl" style={{ color: "var(--color-ink-soft)" }}>
        Amy&apos;s online classes moved from the old class site to amytangerine.com. If you took one, it&apos;s all here:
        every lesson, every video, every printable, and it&apos;s still yours. Email us and we&apos;ll send your link.
      </p>
      <a href={ASK} className="cta-primary w-full sm:w-auto mb-14">
        Email us for your link
      </a>

      {moved.length ? (
        <ul className="grid grid-cols-2 gap-4 md:gap-6 mb-16">
          {moved.map((c) => (
            <li key={c.slug}>
              <Link href={`/classes/${c.slug}`} className="group block">
                {c.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.photo.src}
                    alt={c.photo.alt}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover rounded-sm"
                    style={{ objectPosition: c.photo.position ?? "50% 50%" }}
                  />
                ) : null}
                <span
                  className="block mt-3 text-[15px] md:text-[17px] font-semibold leading-snug group-hover:underline underline-offset-4"
                  style={{ color: "var(--color-ink)" }}
                >
                  {c.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <h2 className="text-[24px] md:text-[28px] font-bold leading-tight mb-2" style={{ color: "var(--color-ink)" }}>
        Questions
      </h2>
      <FaqAccordion items={FAQ} />

      <div className="mt-14 rounded-lg px-6 py-7" style={{ background: "var(--color-paper)" }}>
        <p className="text-[18px] font-semibold mb-2" style={{ color: "var(--color-ink)" }}>
          Still stuck?
        </p>
        <p className="text-[16px] leading-relaxed mb-5" style={{ color: "var(--color-ink-soft)" }}>
          Write to us and a real person will help.
        </p>
        <a href={ASK} className="cta-primary w-full sm:w-auto">
          Email us
        </a>
      </div>
    </main>
  )
}
