// /classes/[slug] : the class home. Locked view without a valid class cookie;
// with one, the day list (open days link, future days show their unlock date).

import { Fragment } from "react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import FreeClassLanding from "@/components/class/free-class-landing"
import { getClass, isDayOpenOn, unlockDate, formatUnlockDate, isLibrary, unitLabel } from "@/lib/classes"
import { viewerDate } from "@/lib/class-viewer"
import { getClassClaim } from "@/lib/class-session"
import { getClassDays, getContainerCues } from "@/lib/class-content"
import { getAnswers } from "@/lib/class-answers"
import { playbackSource } from "@/lib/video"
import GuidedPlayer from "@/components/class/guided-player"
import QuestionBox from "@/components/class/question-box"
import DemoPlayer from "@/components/class/demo-player"
import { myQuestions, QUESTION_MAX_CHARS } from "@/lib/class-questions"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const c = getClass(slug)
  return { title: c ? `${c.title} | Amy Tangerine` : "Class | Amy Tangerine" }
}

export default async function ClassHome({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ locked?: string }>
}) {
  const { slug } = await params
  const c = getClass(slug)
  if (!c) notFound()
  const claim = await getClassClaim(slug)
  const sp = await searchParams
  const library = isLibrary(c)
  const unit = unitLabel(c)

  // A free class (t2499) has no email to look for: the locked view is the signup.
  if (!claim && c.free) {
    return (
      <main className="max-w-4xl mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-24">
        <PageEngagementTracker page={`class-${slug}-locked`} />
        {sp.locked ? (
          <p className="text-[14px] mb-8 text-center" style={{ color: "var(--color-ink-soft)" }}>
            That link didn&apos;t work. Enter your email below and you&apos;re back in.
          </p>
        ) : null}
        <FreeClassLanding c={c} />
      </main>
    )
  }

  if (!claim) {
    return (
      <main className="max-w-xl mx-auto px-6 pt-16 pb-24 text-center">
        <PageEngagementTracker page={`class-${slug}-locked`} />
        <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-4" style={{ color: "var(--color-orange-ink)" }}>
          {c.title}
        </p>
        <h1 className="text-[28px] md:text-[34px] font-bold mb-4" style={{ color: "var(--color-ink)" }}>
          {sp.locked ? "That link didn't work" : "This page is for the class"}
        </h1>
        <p className="text-[15px] leading-relaxed mb-6" style={{ color: "var(--color-ink-soft)" }}>
          {library
            ? "Your class link is in the email Amy sent when this class moved here from the old course site. Open that link and this page unlocks on this device. It works on as many devices as you like, and it never expires."
            : "Your class link is in the email you got when you signed up. Open that link and this page unlocks on this device. It works on as many devices as you like, and it never expires."}
        </p>
        <p className="text-[14px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
          Can&apos;t find it? Write to{" "}
          <a href="mailto:help@amytangerine.com" className="underline underline-offset-2" style={{ color: "var(--color-orange-ink)" }}>
            help@amytangerine.com
          </a>{" "}
          with {library ? "the email you took the class with" : "the email you ordered with"} and we&apos;ll send it again.
        </p>
      </main>
    )
  }

  // A one-lesson library (the Lift Your Creative Spirits guide) skips its list.
  if (library && c.days === 1) redirect(`/classes/${slug}/day/1`)

  const days = getClassDays(slug)
  const now = new Date()
  // The day that unlocked today, if the class is running; marked in the list so
  // a returning student does not have to count.
  // The student's own calendar date, so the "Today" chip and the open days
  // agree with the date on their wall (not Amy's). See lib/class-viewer.
  const today = await viewerDate(now)
  const todayN = library ? null : Array.from({ length: c.days }, (_, i) => i + 1).find((n) => unlockDate(c, n) === today) ?? null
  const answers = library ? {} : await getAnswers(claim)
  const asked = library ? [] : await myQuestions(claim)
  const welcome = c.welcomeVideo ? await playbackSource(c.welcomeVideo) : null
  // The mid-month Q&A video, once Amy has recorded it (t1651): under the box it answers.
  const qa = c.qaVideo ? await playbackSource(c.qaVideo) : null

  return (
    <main className="max-w-2xl mx-auto px-6 pt-16 pb-24">
      <PageEngagementTracker page={`class-${slug}`} />
      <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-4" style={{ color: "var(--color-orange-ink)" }}>
        Your class
      </p>
      <h1 className="text-[32px] md:text-[40px] font-bold leading-tight mb-3" style={{ color: "var(--color-ink)" }}>
        {c.title}
      </h1>
      <p className="text-[16px] leading-relaxed mb-10" style={{ color: "var(--color-ink-soft)" }}>
        {c.tagline}
      </p>

      {welcome ? (
        <section className="mb-14">
          {/* The welcome master is landscape with Amy left of centre; 38% keeps her in the circle. */}
          <GuidedPlayer slug={slug} hls={welcome.hls} hlsQuery={welcome.hlsQuery} mp4={welcome.mp4} poster={welcome.poster} cues={getContainerCues(slug, "welcome")} answers={answers} focus="38% 50%" />
        </section>
      ) : null}

      {library ? null : (
      <p className="text-[14px] mb-10">
        <Link href={`/classes/${slug}/how`} className="underline underline-offset-4" style={{ color: "var(--color-orange-ink)" }}>
          How the class works
        </Link>
      </p>
      )}

      <ol className="divide-y" style={{ borderColor: "var(--color-border)" }}>
        {Array.from({ length: c.days }, (_, i) => i + 1).map((n) => {
          const open = isDayOpenOn(c, n, today)
          const d = days.find((x) => x.day === n)
          const label = d?.title ?? `${unit} ${n}`
          // A library class with modules (Fresh Takes) gets a heading where the module changes.
          const prevModule = days.find((x) => x.day === n - 1)?.module
          const heading = d?.module && d.module !== prevModule ? d.module : null
          return (
            <Fragment key={n}>
            {heading ? (
              <li className="pt-10 pb-3 text-[12px] uppercase tracking-[0.2em] font-semibold" style={{ color: "var(--color-orange-ink)" }}>
                {heading}
              </li>
            ) : null}
            <li className="py-4 flex items-baseline gap-4">
              <span className={`${library ? "w-20" : "w-14"} shrink-0 text-[12px] uppercase tracking-[0.12em] font-semibold`} style={{ color: open ? "var(--color-orange)" : "var(--color-ink-soft)" }}>
                {unit} {n}
              </span>
              {open ? (
                <span className="flex items-baseline gap-3 flex-wrap">
                  <Link href={`/classes/${slug}/day/${n}`} className="text-[17px] font-semibold underline-offset-4 hover:underline" style={{ color: "var(--color-ink)" }}>
                    {label}
                  </Link>
                  {n === todayN ? (
                    <span className="text-[12px] uppercase tracking-[0.12em] font-semibold" style={{ color: "var(--color-orange-ink)" }}>
                      Today
                    </span>
                  ) : null}
                </span>
              ) : (
                <span className="text-[15px]" style={{ color: "var(--color-ink-soft)" }}>
                  Opens {formatUnlockDate(unlockDate(c, n))}
                </span>
              )}
            </li>
            </Fragment>
          )
        })}
      </ol>

      {library ? null : (
        <section className="mt-16 max-w-[520px]">
          <QuestionBox slug={slug} initial={asked} max={QUESTION_MAX_CHARS} />
        </section>
      )}

      {qa ? (
        <section className="mt-14">
          <p className="text-[12px] uppercase tracking-[0.18em] font-semibold mb-4" style={{ color: "var(--color-ink-soft)" }}>
            Amy answers your questions
          </p>
          <DemoPlayer hls={qa.hls} hlsQuery={qa.hlsQuery} mp4={qa.mp4} poster={qa.poster} caption="Recorded in the middle of the month, from the questions left in the box." />
          {/* Amy says "I'm going to link it here" near the end of the Glimmers Q&A (11/18). */}
          {slug === "glimmers" ? (
            <p className="mt-4 text-[14px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
              The podcast episode Amy mentions:{" "}
              <Link href="/blog/podcast-creating-atomic-habits-with-james-clear" className="underline underline-offset-4" style={{ color: "var(--color-orange-ink)" }}>
                Creating Atomic Habits with James Clear
              </Link>
              .
            </p>
          ) : null}
        </section>
      ) : null}

      <p className="mt-12 text-[13px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
        {library ? null : <>Order #{claim.orderRef}. </>}{c.free ? <>Lost your way back? Sign up again at <Link href={c.free.path} className="underline underline-offset-2" style={{ color: "var(--color-orange-ink)" }}>amytangerine.com{c.free.path}</Link> with the same email. </> : null}Questions or a lost link:{" "}
        <a href="mailto:help@amytangerine.com" className="underline underline-offset-2" style={{ color: "var(--color-orange-ink)" }}>
          help@amytangerine.com
        </a>
        .
      </p>
    </main>
  )
}
