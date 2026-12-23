// /classes/[slug]/day/[n] : one day's prompt. Needs the class cookie AND the
// day to be open by date; a future day shows its unlock date instead of the
// prompt (the URL is guessable, the content is not served early).
//
// Layout is the Lightbulb shape (classes-on-site-scope, "observed" section):
// an optional circle video on the left, the prompt column with the saved
// answer on the right; without a video the prompt column stands alone.

import Link from "next/link"
import Image from "next/image"
import { notFound, redirect } from "next/navigation"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import PromptBlock from "@/components/class/prompt-block"
import GuidedPlayer from "@/components/class/guided-player"
import DemoPlayer from "@/components/class/demo-player"
import ZoomImage from "@/components/class/zoom-image"
import { getClass, isDayOpenOn, unlockDate, formatUnlockDate, isLibrary } from "@/lib/classes"
import { viewerDate } from "@/lib/class-viewer"
import { getClassClaim } from "@/lib/class-session"
import { getClassDay, getClassDays, fileSize } from "@/lib/class-content"
import { getAnswers } from "@/lib/class-answers"
import { playbackSource } from "@/lib/video"

export const dynamic = "force-dynamic"

const link = { color: "var(--color-orange-ink)" }
// The field under the steps is a log of the paper page, not the answer (10/14).
const LOG_LABEL = "Your page, in a line"
const LOG_PLACEHOLDER = "What went on the page? (optional)"

// A library lesson's text keeps its links where the author put them, written
// [label](https://...). Anything else is plain text.
function inline(text: string) {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g)
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/)
    if (!m) return part
    return (
      <a key={i} href={m[2]} target="_blank" rel="noopener sponsored" className="underline underline-offset-2" style={link}>
        {m[1]}
      </a>
    )
  })
}

// The tab names the lesson (finding A5, 12/17). A daily class names only the
// day, so a guessed URL never shows a title before its date.
export async function generateMetadata({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n } = await params
  const c = getClass(slug)
  if (!c) return { title: "Class | Amy Tangerine" }
  const lesson = isLibrary(c) ? getClassDay(slug, Number(n)) : null
  return {
    title: lesson ? `${lesson.title} | ${c.title}` : `Day ${n} | ${c.title}`,
    robots: { index: false, follow: false },
  }
}

// One heading style for a lesson's subheads and list labels: real headings, so a
// screen reader can move through the lesson by them (finding A6, 12/17).
const SUBHEAD = "text-[14px] uppercase tracking-[0.16em] font-semibold"

export default async function ClassDayPage({ params }: { params: Promise<{ slug: string; n: string }> }) {
  const { slug, n: nRaw } = await params
  const c = getClass(slug)
  if (!c) notFound()
  const n = Number(nRaw)
  if (!Number.isInteger(n) || n < 1 || n > c.days) notFound()

  const claim = await getClassClaim(slug)
  if (!claim) redirect(`/classes/${slug}`)

  // A self-paced library (Kajabi move, t2495): every lesson open, watched not logged.
  if (isLibrary(c)) {
    const lesson = getClassDay(slug, n)
    if (!lesson) notFound()
    // The button carries the words; the "(PDF, 14 pages)" moves under it beside the
    // size, so a long label doesn't wrap to an orphan word on a phone (12/17 sweep).
    const files = (lesson.files ?? []).map((f) => {
      const m = f.label.match(/^(.*?)\s*\(([^)]*)\)\s*$/)
      const detail = [m?.[2], fileSize(slug, f.name)].filter(Boolean).join(", ")
      return { ...f, button: m ? m[1] : f.label, detail }
    })
    const videos = await Promise.all(
      (lesson.demo ? [lesson.demo].flat() : []).map(async (d) => ({ ...d, src: await playbackSource(d.id, undefined, d.mp4) })),
    )
    return (
      <main className="max-w-3xl mx-auto px-6 pt-12 pb-24">
        <PageEngagementTracker page={`class-${slug}-lesson-${n}`} />
        <p className="text-[14px] mb-8">
          <Link href={`/classes/${slug}`} className="underline underline-offset-2" style={{ color: "var(--color-ink-soft)" }}>
            All lessons in {c.title}
          </Link>
        </p>
        <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-4" style={link}>
          {c.days > 1 ? `Lesson ${n} of ${c.days}` : c.free?.kicker ?? "Lesson 1"}
        </p>
        {lesson.module ? (
          <p className="text-[14px] mb-2" style={{ color: "var(--color-ink-soft)" }}>
            {lesson.module}
          </p>
        ) : null}
        <h1 className="text-[28px] md:text-[36px] font-bold leading-tight mb-10" style={{ color: "var(--color-ink)" }}>
          {lesson.title}
        </h1>
        {videos.map((d) =>
          d.src ? (
            <div key={d.id} className="mb-12">
              <DemoPlayer hls={d.src.hls} hlsQuery={d.src.hlsQuery} mp4={d.src.mp4} poster={d.poster ?? d.src.poster} caption={d.caption} label={lesson.title} />
            </div>
          ) : (
            <p key={d.id} className="mb-12 text-[15px] italic" style={{ color: "var(--color-ink-soft)" }}>
              The video for this lesson is not loading right now. Write to help@amytangerine.com and we will sort it out.
            </p>
          ),
        )}
        {files.length ? (
          // The printables sit under a long lesson; say so up top (finding A3, 12/17).
          <p className="-mt-6 mb-10 text-[15px]">
            <a href="#printables" className="underline underline-offset-2 font-semibold" style={link}>
              {files.length === 1 ? "This lesson has a printable. Go to it" : `This lesson has ${files.length} printables. Go to them`}
            </a>
          </p>
        ) : null}
        <div className="max-w-2xl">
          {lesson.body.length ? (
            <div className="space-y-5">
              {lesson.body.map((para, i) => (
                <p key={i} className="text-[17px] leading-relaxed" style={{ color: "var(--color-ink)" }}>
                  {para}
                </p>
              ))}
            </div>
          ) : null}
          {(lesson.sections ?? []).map((b, i) =>
            "p" in b ? (
              <p
                key={i}
                className={b.small ? "mt-5 text-[14px] italic leading-relaxed" : "mt-5 text-[17px] leading-relaxed"}
                style={{ color: b.small ? "var(--color-ink-soft)" : "var(--color-ink)" }}
              >
                {inline(b.p)}
              </p>
            ) : "h" in b ? (
              <h2 key={i} className={`${SUBHEAD} mt-10 mb-1`} style={link}>
                {b.h}
              </h2>
            ) : "quote" in b ? (
              <blockquote
                key={i}
                className="mt-6 pl-5 border-l-4 text-[17px] italic leading-relaxed"
                style={{ borderColor: "var(--color-orange)", color: "var(--color-ink)" }}
              >
                {inline(b.quote)}
              </blockquote>
            ) : "img" in b ? (
              // Opens bigger on a tap (finding A1, 12/17).
              <ZoomImage key={i} src={b.img} alt={b.alt} />
            ) : "youtube" in b ? (
              <div key={i} className="mt-6 w-full aspect-video overflow-hidden rounded-sm" style={{ background: "var(--color-gray-light)" }}>
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${b.youtube}?rel=0`}
                  title={b.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="w-full h-full block border-0"
                />
              </div>
            ) : (
              <section key={i} className="mt-6">
                {b.label ? (
                  <h3 className={`${SUBHEAD} mt-10 mb-4`} style={link}>
                    {b.label}
                  </h3>
                ) : null}
                {(() => {
                  const items = b.list.map((it) => {
                    const text = typeof it === "string" ? it : it.text
                    const links = typeof it === "string" ? [] : it.links
                    return (
                      <li key={text} className="text-[16px] leading-relaxed" style={{ color: "var(--color-ink)" }}>
                        {inline(text)}
                        {links.map((l) => (
                          <span key={l.href}>
                            {" "}
                            <a href={l.href} target="_blank" rel="noopener sponsored" className="underline underline-offset-2" style={link}>
                              {l.label}
                            </a>
                          </span>
                        ))}
                      </li>
                    )
                  })
                  return b.ordered ? <ol className="list-decimal pl-6 space-y-2">{items}</ol> : <ul className="list-disc pl-6 space-y-2">{items}</ul>
                })()}
              </section>
            ),
          )}
          {files.length ? (
            <section id="printables" className="mt-12 scroll-mt-6">
              <h2 className={`${SUBHEAD} mb-5`} style={link}>
                {files.length === 1 ? "Printable for this lesson" : "Printables for this lesson"}
              </h2>
              <ul className="space-y-4">
                {files.map((f) => (
                  <li key={f.name} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <a href={`/classes/${slug}/files/${encodeURIComponent(f.name)}`} className="cta-teal cta--compact w-full sm:w-auto">
                      {f.button}
                    </a>
                    {f.detail ? (
                      <span className="text-[13px] text-center sm:text-left" style={{ color: "var(--color-ink-soft)" }}>
                        {f.detail}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <LessonNav slug={slug} classTitle={c.title} n={n} days={c.days} />
      </main>
    )
  }

  // Gated on the student's own calendar date, not Pacific (lib/class-viewer).
  const today = await viewerDate()
  const open = isDayOpenOn(c, n, today)
  const day = open ? getClassDay(slug, n) : null
  const answers = open ? await getAnswers(claim) : {}
  const src = day?.video ? await playbackSource(day.video.id) : null
  const photos = day?.photo ? [day.photo].flat() : []
  const demos = await Promise.all(
    (day?.demo ? [day.demo].flat() : []).map(async (d) => ({ ...d, src: await playbackSource(d.id, undefined, d.mp4) })),
  )
  // Every daily-class day carries a prompt; the fallback only satisfies the type.
  const prompt = day?.prompt ?? { key: `d${String(n).padStart(2, "0")}`, steps: [] as string[], quoteBack: undefined as string | undefined }
  const quote = prompt.quoteBack && answers[prompt.quoteBack]
    ? { label: "You wrote earlier:", text: answers[prompt.quoteBack] }
    : null
  const isLast = n === c.days
  const allDays = isLast ? getClassDays(slug) : []
  // The last day reads the month back. The writing lives in the paper journal and
  // the typed line is optional, so most students have none (d099, 12/4): every day
  // is listed as a map, and a typed line shows under its day only if there is one.
  const lineFor = (key: string) => answers[key]?.trim() ?? ""
  const hasLines = allDays.some((d) => lineFor(d.prompt?.key ?? ""))

  return (
    <main className="max-w-4xl mx-auto px-6 pt-12 pb-24">
      <PageEngagementTracker page={`class-${slug}-day`} />
      <p className="text-[12px] mb-8">
        <Link href={`/classes/${slug}`} className="underline underline-offset-2" style={{ color: "var(--color-ink-soft)" }}>
          {c.title}
        </Link>
      </p>
      <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-6" style={link}>
        Day {n} of {c.days}
      </p>

      {!open || !day ? (
        <div className="max-w-2xl">
          <h1 className="text-[28px] md:text-[34px] font-bold leading-tight mb-4" style={{ color: "var(--color-ink)" }}>
            Not yet
          </h1>
          <p className="text-[16px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
            Day {n} opens {formatUnlockDate(unlockDate(c, n))}. One day at a time is the point.
          </p>
        </div>
      ) : src && day.video ? (
        <GuidedPlayer
          slug={slug}
          hls={src.hls}
          hlsQuery={src.hlsQuery}
          mp4={src.mp4}
          poster={src.poster}
          answers={answers}
          open
          cues={[
            ...(day.video.cues ?? []).map((cue) => ({ ...cue, headline: day.title, steps: prompt.steps, label: LOG_LABEL, placeholder: LOG_PLACEHOLDER, quoteBack: quote })),
            ...((day.video.cues ?? []).length ? [] : [{ at: 0, key: prompt.key, headline: day.title, steps: prompt.steps, label: LOG_LABEL, placeholder: LOG_PLACEHOLDER, quoteBack: quote }]),
          ]}
        />
      ) : (
        <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-start">
          {photos.length ? (
            <div className="shrink-0 w-full md:w-[300px] space-y-4">
              {photos.map((ph) => (
                <Image key={ph.src} src={ph.src} alt={ph.alt} width={600} height={600} className="w-full h-auto rounded-sm" />
              ))}
            </div>
          ) : null}
          <div className="flex-1 max-w-[520px]">
            <PromptBlock
              slug={slug}
              promptKey={prompt.key}
              headline={day.title}
              steps={prompt.steps}
              label={LOG_LABEL}
              placeholder={LOG_PLACEHOLDER}
              quoteBack={quote}
              initial={answers[prompt.key] ?? ""}
            />
          </div>
        </div>
      )}

      {open && day ? (
        <div className="max-w-2xl mt-14">
          {day.body.length ? (
            <div className="space-y-5">
              {day.body.map((p, i) => (
                <p key={i} className="text-[17px] leading-relaxed" style={{ color: "var(--color-ink)" }}>
                  {p}
                </p>
              ))}
            </div>
          ) : null}
          {day.extras ? (
            <section className="mt-12">
              <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-6" style={link}>
                {day.extras.label}
              </p>
              {day.extras.intro ? (
                <p className="text-[17px] leading-relaxed mb-8" style={{ color: "var(--color-ink)" }}>
                  {day.extras.intro}
                </p>
              ) : null}
              <ul className="space-y-5">
                {day.extras.items.map((it) => (
                  <li key={it.title} className="text-[16px] leading-relaxed" style={{ color: "var(--color-ink)" }}>
                    <strong className="font-semibold">{it.title}</strong> {it.text}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {demos.map((d) =>
            d.src ? (
              <div key={d.id} className="mt-12">
                <DemoPlayer hls={d.src.hls} hlsQuery={d.src.hlsQuery} mp4={d.src.mp4} poster={d.poster ?? d.src.poster} caption={d.caption} />
              </div>
            ) : null,
          )}
          {day.files?.length ? (
            <ul className="mt-10 space-y-2">
              {day.files.map((f) => (
                <li key={f.name}>
                  <a
                    href={`/classes/${slug}/files/${encodeURIComponent(f.name)}`}
                    className="cta-teal cta--compact"
                  >
                    {f.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {isLast ? (
            <section className="mt-16">
              <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-6" style={link}>
                Your thirty little pages
              </p>
              <p className="text-[15px] italic mb-8" style={{ color: "var(--color-ink-soft)" }}>
                {hasLines
                  ? "The month, day by day, with the lines you left. The pages themselves are in your journal."
                  : "The month, day by day. Turn to each page in your journal as you go."}
              </p>
              <ol className="space-y-3">
                {allDays.map((d) => {
                  const line = lineFor(d.prompt?.key ?? "")
                  return (
                    <li key={d.day} className={line ? "py-2" : undefined}>
                      <p className={`text-[12px] uppercase tracking-[0.12em] font-semibold${line ? " mb-1" : ""}`} style={{ color: "var(--color-ink-soft)" }}>
                        Day {d.day}: {d.title}
                      </p>
                      {line ? (
                        <p className="text-[16px] leading-relaxed whitespace-pre-wrap" style={{ color: "var(--color-ink)" }}>
                          {line}
                        </p>
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </section>
          ) : null}
        </div>
      ) : null}

      <nav className="mt-14 flex justify-between text-[14px] max-w-2xl">
        {n > 1 ? (
          <Link href={`/classes/${slug}/day/${n - 1}`} className="underline underline-offset-2" style={link}>
            Day {n - 1}
          </Link>
        ) : <span />}
        {n < c.days && isDayOpenOn(c, n + 1, today) ? (
          <Link href={`/classes/${slug}/day/${n + 1}`} className="underline underline-offset-2" style={link}>
            Day {n + 1}
          </Link>
        ) : <span />}
      </nav>
    </main>
  )
}

// Next and previous as buttons that name the lesson, a way back to the list, and
// a finish line on the last lesson instead of a dead end (finding A2, 12/17).
function LessonNav({ slug, classTitle, n, days }: { slug: string; classTitle: string; n: number; days: number }) {
  if (days < 2) return null
  const prev = n > 1 ? getClassDay(slug, n - 1) : null
  const next = n < days ? getClassDay(slug, n + 1) : null
  // Two matching cards, always both: an end of the class fills its empty side with
  // the way back to the list. The page's one solid button stays the printable (JC 12/22).
  const card = "flex flex-col justify-center rounded-lg px-5 py-4 min-h-[84px] transition-colors hover:bg-[var(--color-teal-tint)]"
  const ring = { boxShadow: "inset 0 0 0 1.5px var(--color-teal)", color: "var(--color-ink)" }
  const kicker = "block text-[12px] uppercase tracking-[0.16em] font-semibold mb-1"
  const name = "block text-[16px] font-semibold leading-snug text-balance"
  return (
    <nav aria-label="Lessons" className="mt-14">
      {next ? null : (
        <div className="mb-8 rounded-lg px-6 py-6" style={{ background: "var(--color-paper)" }}>
          <p className="text-[20px] font-bold leading-snug mb-2" style={{ color: "var(--color-ink)" }}>
            {`That's the last lesson of ${classTitle}.`}
          </p>
          <p className="text-[16px] leading-relaxed mb-5" style={{ color: "var(--color-ink)" }}>
            Every lesson stays open, so come back to any of them whenever you like.
          </p>
          <Link href={`/classes/${slug}`} className="cta-teal cta--compact w-full sm:w-auto">
            Back to all lessons
          </Link>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {/* On a phone the cards stack, and Next comes first. */}
        {prev ? (
          <Link href={`/classes/${slug}/day/${n - 1}`} className={`${card} order-2 sm:order-1${next ? "" : " sm:col-span-2"}`} style={ring}>
            <span className={kicker} style={link}>Previous: lesson {n - 1}</span>
            <span className={name}>{prev.title}</span>
          </Link>
        ) : (
          <Link href={`/classes/${slug}`} className={`${card} order-2 sm:order-1`} style={ring}>
            <span className={kicker} style={link}>Back to</span>
            <span className={name}>All lessons</span>
          </Link>
        )}
        {next ? (
          <Link href={`/classes/${slug}/day/${n + 1}`} className={`${card} order-1 sm:order-2 sm:text-right`} style={ring}>
            <span className={kicker} style={link}>Next: lesson {n + 1}</span>
            <span className={name}>{next.title}</span>
          </Link>
        ) : null}
      </div>
      {prev && next ? (
        <p className="mt-6 text-center text-[15px]">
          <Link href={`/classes/${slug}`} className="underline underline-offset-2" style={link}>
            All lessons
          </Link>
        </p>
      ) : null}
    </nav>
  )
}
