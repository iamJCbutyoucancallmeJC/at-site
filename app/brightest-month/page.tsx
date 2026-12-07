// /brightest-month : the public sales page for Brightest Month, the January 2027
// class (vault t2427). Same shape as /glimmers and the same checklist
// (sales-page-guide.md in the vault).
//
// FIRST DRAFT FOR AMY'S READ. The facts are the plan she picked on 12/5 and JC's
// yes on 12/7: $37, Monday January 11 to Tuesday February 9, past students $27
// with a one-time code through January 11, on sale Thursday December 17. The
// story paragraphs and "Who it is for" are written for her to rewrite; the taste
// of the month comes from her prompt Sheet and follows it when she edits.
//
// Hidden on production until lib/classes.ts says `sales.live: true` (the on-sale
// commit); preview deploys and the dev server always render it. The Join button
// checks the Storefront API at the moment of the click, so until
// class-go-live.mjs brightest-month --open the page says when checkout opens.
//
// Still to come, in this order: her page stills from the Wed 12/9 shoot replace
// HERO (a stand-in from her About page); the "class is open" video plays once
// BRIGHTEST_MONTH_OPEN_VIDEO_ID is set, and needs its captions file in the same commit.

import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import JoinClassButton from "@/components/class/join-class-button"
import DemoPlayer from "@/components/class/demo-player"
import { getClass, salesPageVisible, formatUnlockDate } from "@/lib/classes"
import { getProductByHandle } from "@/lib/shopify"
import { playbackSource } from "@/lib/video"

export const dynamic = "force-dynamic"

const SLUG = "brightest-month"
// Past-student codes arrive as /brightest-month?code=BRIGHT-XXXXXX from the Klaviyo email
// and are applied at checkout by the Join button (app/api/checkout/class). Shape-checked
// here so nothing else from the query string travels.
const CODE_SHAPE = /^[A-Z0-9-]{4,40}$/
// What a past student pays with the code: $10 off the class.
const PAST_STUDENT_PRICE = "$27"

// Stand-in until the 12/9 stills of her current pages are in.
const HERO = { src: "/images/about/amy-hero.webp", width: 2500, height: 3125, alt: "Amy Tangerine" }

export const metadata: Metadata = {
  title: "Brightest Month | Amy Tangerine",
  description: "Thirty days to set up your year, one page at a time. One prompt a day, in your own notebook, starting January 11. A class with Amy Tangerine.",
  alternates: { canonical: "/brightest-month" },
  openGraph: {
    title: "Brightest Month, a January class with Amy Tangerine",
    description: "Thirty days to set up your year, one page at a time. One prompt a day, in your own notebook, starting January 11.",
    url: "/brightest-month",
    siteName: "Amy Tangerine",
    type: "website",
    images: [{ url: HERO.src, width: HERO.width, height: HERO.height, alt: HERO.alt }],
  },
}

function dollars(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`
}

// From the prompt Sheet (Days 1, 9, 10, 16 and 22 as of 12/7).
const TASTE = [
  ["Your word for 2027", "pick one word for the year and write it big on the first page."],
  ["ABCs of me", "one thing for every letter that inspires you or makes you who you are."],
  ["The love list", "two pages of the things, the people and the places you love."],
  ["Your people", "print photos of the people who lift you up and build a spread around them."],
  ["Twelve pages", "a page for each month of 2027, each with one prompt to come back to."],
]

const QUESTIONS: [string, React.ReactNode][] = [
  ["When does it start?", "Day 1 opens Monday, January 11. Day 30 is Tuesday, February 9."],
  ["How much time does it take?", "Most days are a list or a few lines. The week of spreads is worth a little longer if you have it."],
  ["What if I fall behind?", "Nothing closes. Each day opens on its day and stays open. Do two on a Saturday."],
  ["Can I join after January 11?", "Yes. Every day that has already opened is waiting for you, so you start at Day 1 and catch up at your own pace."],
  ["Do I need special supplies?", "A notebook and a pen. Any notebook works, and so do the supplies you already have. Day 1 has the list of what Amy uses, if you want it."],
  ["How do I get the class?", "Your link arrives by email after checkout. It opens the class on your phone or laptop, with nothing to log in to. Questions about an order go to help@amytangerine.com."],
  ["Can I give it as a gift?", "Yes, and nothing has to ship. Buy the class, then forward the email with the class link to the person it is for. The link is theirs to keep."],
  ["Is this the same as Your Brightest Year Yet?", `Same heart, made new. Your Brightest Year Yet was a six-week workshop in 2020. This is thirty days, with prompts written for 2027. If you took it, your price is ${PAST_STUDENT_PRICE} with the code in your email.`],
  ["How long do I have access?", "For good. The link in your email never expires."],
]

export default async function BrightestMonthSalesPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const c = getClass(SLUG)
  if (!c || !salesPageVisible(c)) notFound()
  const sp = await searchParams
  const code = typeof sp.code === "string" && CODE_SHAPE.test(sp.code.trim().toUpperCase()) ? sp.code.trim().toUpperCase() : ""
  const open = c.openVideo ? await playbackSource(c.openVideo) : null

  let available = false
  let price = dollars(c.sales.price)
  try {
    const product = await getProductByHandle(c.sales.productHandle, "US")
    const v = product?.variants.nodes[0]
    if (v?.availableForSale && v.price.currencyCode === "USD") {
      available = true
      price = dollars(Number(v.price.amount))
    }
  } catch { /* Shopify down: the page still reads; the button says not yet. */ }
  const notYet = `Checkout opens ${formatUnlockDate(c.sales.onSaleDate)}. Day 1 is Monday, January 11.`
  // Same words as the email's button (email-copy-guide.md: the label matches the page).
  const joinLabel = code ? "Join the class with your code" : `Join the class for ${price}`
  const facts = [code ? `${PAST_STUDENT_PRICE} with your code` : `${price}, lifetime access`, "January 11 to February 9", "One prompt a day", "Any notebook works"]
  const secondary = "text-ink-soft"

  return (
    <main className="max-w-6xl mx-auto px-5 md:px-10 py-10 md:py-16">
      <PageEngagementTracker page={`class-${SLUG}-sales`} />

      <section className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
        <div>
          <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-5" style={{ color: "var(--color-orange-ink)" }}>
            A thirty-day class with Amy
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight mb-5">{c.title}</h1>
          <p className="text-lg md:text-xl leading-relaxed mb-6">
            Thirty days to set up your year, one page at a time. One prompt a day, in your own notebook, starting January 11.
          </p>
          <ul role="list" aria-label="The class at a glance" className="flex flex-wrap gap-2 mb-8">
            {facts.map((f) => (
              <li key={f} className="text-[14px] md:text-[15px] font-semibold rounded-full px-3 md:px-4 py-1 md:py-1.5" style={{ background: "var(--color-orange-light)", color: "var(--color-ink)" }}>
                {f}
              </li>
            ))}
          </ul>
          <JoinClassButton slug={SLUG} available={available} label={joinLabel} notYet={notYet} code={code} />
          {code ? (
            <p className="text-sm leading-relaxed mt-5" style={{ color: "var(--color-ink)" }}>
              Your returning-student code <span className="font-semibold">{code}</span> is applied at checkout, so your price is {PAST_STUDENT_PRICE}.
            </p>
          ) : null}
          <p className={`text-sm leading-relaxed mt-5 ${secondary}`}>
            Already joined?{" "}
            <Link href={`/classes/${SLUG}`} className="underline underline-offset-4" style={{ color: "var(--color-ink)" }}>
              Open your class
            </Link>
            .
          </p>
        </div>
        <figure>
          <Image
            src={HERO.src}
            alt={HERO.alt}
            width={HERO.width}
            height={HERO.height}
            className="rounded-2xl w-full h-auto"
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
          />
        </figure>
      </section>

      {open ? (
        <section className="mt-14 md:mt-20 max-w-3xl">
          <DemoPlayer hls={open.hls} hlsQuery={open.hlsQuery} mp4={open.mp4} poster={open.poster} label="Amy on Brightest Month" />
          <div className="mt-6">
            <JoinClassButton slug={SLUG} available={available} label={joinLabel} notYet={notYet} code={code} />
          </div>
        </section>
      ) : null}

      <section className="mt-14 md:mt-20 max-w-3xl space-y-6 text-lg leading-relaxed">
        <p>
          January gets loud about resolutions. This is a quieter way in: a notebook, a pen, the supplies you already have, and one small prompt every morning for thirty days.
        </p>
        <p>
          We start with a word for the year. Then we look back at 2026, choose what we want more of, make the spreads, and finish with a page for each month of 2027, each with a prompt on it. The class ends on Day 30. The notebook keeps going all year.
        </p>
        <p>
          I first taught this as Your Brightest Year Yet in 2020, six weeks long. This is that class made new: thirty days, prompts written for 2027, my own pages from this year, and a home on my own site.
        </p>
      </section>

      <section className="mt-14 md:mt-20 grid md:grid-cols-2 gap-10 md:gap-16 max-w-5xl">
        <div>
          <h2 className="text-2xl font-bold mb-5">What you get</h2>
          <ul className="space-y-4 text-lg leading-relaxed list-disc pl-5">
            <li>Thirty daily prompts, one opening each morning from January 11 through February 9.</li>
            <li>A month with a shape: look back, choose, make, carry.</li>
            <li>Short videos where a page is easier to show than to tell: my layering, my lettering, my own notebook.</li>
            <li>A page for each month of 2027 with a prompt on it, so you leave with twelve prompts to carry through the year.</li>
            <li>Lifetime access. Your link never expires.</li>
          </ul>
        </div>
        <div className="space-y-10">
          <div>
            <h2 className="text-2xl font-bold mb-4">How it works</h2>
            <p className="text-lg leading-relaxed">
              Buy the class and your link arrives by email. Open it on your phone or your laptop, on as many devices as you like. Each day&apos;s prompt opens on its day, so the month has a rhythm instead of a pile. Miss a day, catch up whenever you like. Nothing to log in to, no password to remember.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-4">What you need</h2>
            <p className="text-lg leading-relaxed">
              A notebook and whatever you already have: pens, tape, stickers, a glue stick, scraps, a few printed photos. Any notebook works.
            </p>
          </div>
        </div>
      </section>

      {available ? (
        <section className="mt-12 md:mt-14 max-w-3xl">
          <JoinClassButton slug={SLUG} available={available} label={joinLabel} notYet={notYet} code={code} />
        </section>
      ) : null}

      <section className="mt-14 md:mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold mb-5">A taste of the month</h2>
        <ul className="space-y-4 text-lg leading-relaxed">
          {TASTE.map(([lead, rest]) => (
            <li key={lead}>
              <span className="font-semibold">{lead}:</span> {rest}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 md:mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold mb-4">Who it is for</h2>
        <p className="text-lg leading-relaxed">
          Anyone who wants to start the year on paper. You do not need to be a scrapbooker or an artist. If a blank planner in January has ever felt like pressure, this is the gentler version: the prompt shows up, you answer, and the pages add up.
        </p>
      </section>

      <section className="mt-14 md:mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold mb-4">It makes a good gift</h2>
        <p className="text-lg leading-relaxed">
          It arrives by email the minute you buy it, so there is nothing to ship. Forward the email with the class link to the person it is for, and the class is theirs.
        </p>
      </section>

      {/* Trust in place of testimonials: none on record for this class, so this is
          Amy's own About page, in its words (sales-page-guide.md). */}
      <section className="mt-14 md:mt-20 max-w-3xl flex flex-col sm:flex-row gap-6 sm:items-center">
        <Image
          src="/images/about/amy-hero.webp"
          alt=""
          width={240}
          height={300}
          className="rounded-2xl object-cover w-[96px] h-[120px] flex-shrink-0"
        />
        <div>
          <h2 className="text-2xl font-bold mb-3">About Amy</h2>
          <p className="text-lg leading-relaxed">
            Amy Tangerine is a modern-day memory keeper and self-proclaimed hobby collector, with creative journaling at the heart of it all. She has taught crafty workshops all over the world and filmed tons of YouTube videos, and she&apos;s all about helping others find joy in crafting a life they love.{" "}
            <Link href="/about" className="underline underline-offset-4">More about Amy</Link>
          </p>
        </div>
      </section>

      <section className="mt-14 md:mt-20 max-w-3xl rounded-2xl p-7 md:p-10" style={{ background: "var(--color-orange-light)" }}>
        <h2 className="text-2xl font-bold mb-3">The price</h2>
        {code ? (
          <>
            <p className="text-3xl font-semibold mb-2">{PAST_STUDENT_PRICE} <span className="text-base font-normal">USD, with your code (usually {price})</span></p>
            <p className="text-lg leading-relaxed mb-7">For the class, with lifetime access. Your code is applied at checkout.</p>
          </>
        ) : (
          <>
            <p className="text-3xl font-semibold mb-2">{price} <span className="text-base font-normal">USD</span></p>
            <p className="text-lg leading-relaxed mb-7">For the class, with lifetime access.</p>
          </>
        )}
        <JoinClassButton slug={SLUG} available={available} label={joinLabel} notYet={notYet} code={code} />
        {code ? null : (
          <p className="text-base leading-relaxed mt-7">
            If you took Your Brightest Year Yet, or Glimmers and Gratitude this fall, your price is {PAST_STUDENT_PRICE} with the code in your email, through Monday, January 11. Can&apos;t find it? Write to{" "}
            <a href="mailto:help@amytangerine.com" className="underline underline-offset-4">help@amytangerine.com</a>{" "}
            and we will find you.
          </p>
        )}
      </section>

      <section className="mt-14 md:mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold mb-6">Questions</h2>
        <dl className="space-y-7">
          {QUESTIONS.map(([q, a]) => (
            <div key={q}>
              <dt className="text-lg font-semibold mb-1">{q}</dt>
              <dd className="text-lg leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {available ? (
        <section className="mt-14 md:mt-20 max-w-3xl">
          <p className="text-lg leading-relaxed mb-6">Day 1 opens Monday, January 11.</p>
          <JoinClassButton slug={SLUG} available={available} label={joinLabel} notYet={notYet} code={code} />
        </section>
      ) : null}
    </main>
  )
}
