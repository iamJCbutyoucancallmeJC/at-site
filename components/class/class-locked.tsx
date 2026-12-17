// The class page for someone without a class link on this device (or whose link
// failed): t2497 follow-up, JC 12/17 ("a better colorful page if you hit this page
// and you don't have access to the class").
//
// The colour is Amy's own: the rays and the rising sun are the "shine bright"
// mural behind her on the home page hero, sampled from homepage-hero.jpg (sun
// #F8E44D; rays peach, green, aqua, blue, purple, light pink, hot pink, plus her
// orange). The card on top follows the /glimmers hero: kicker, title, plain text,
// pink chips, the orange pill, and a real photo of the class's own work.
//
// What it says: where the link is, that it never expires, and one button that
// opens an email to help@ already addressed and titled, so a lost link is one
// tap away. A class still on sale also points at its sales page.

import Image from "next/image"
import Link from "next/link"
import { type ClassDef, isLibrary, salesPageVisible } from "@/lib/classes"

const RAYS = ["#F5C187", "#86DE64", "#9DE8EB", "#4699DF", "#BC66C3", "#F0BAD2", "#E86599", "#FD891C"]
const SUN = "#F8E44D"
const RAY_DEG = 7

// Every class gets the full page, including ones added later without a photo of
// their own (JC 12/17: "this should be the behavior for all classes moving
// forward"): Amy on her quilt-print sofa, the /about hero, stands in.
const DEFAULT_PHOTO = { src: "/images/about/amy-hero.webp", alt: "Amy Tangerine in her studio, on a sofa covered in a bright quilt print", position: "50% 32%" }

// Rays fanning up from the middle of the bottom edge, like the mural.
const raysBackground = `repeating-conic-gradient(from -90deg at 50% 100%, ${RAYS.map(
  (c, i) => `${c} ${i * RAY_DEG}deg ${(i + 1) * RAY_DEG}deg`,
).join(", ")})`

export default function ClassLocked({ c, failed }: { c: ClassDef; failed: boolean }) {
  const library = isLibrary(c)
  const photo = c.photo ?? DEFAULT_PHOTO
  const onSale = !!c.sales && salesPageVisible(c)
  const mailto =
    "mailto:help@amytangerine.com" +
    `?subject=${encodeURIComponent(`My class link: ${c.title}`)}` +
    `&body=${encodeURIComponent(
      `Hi! Could you send me my link for ${c.title}?\n\nThe email I ${library ? "took the class with" : "ordered with"} is: \n\nThank you!`,
    )}`

  const chips = library
    ? ["Still yours", "Every lesson open", "Works on any device", "Never expires"]
    : ["Works on any device", "Never expires"]

  return (
    <section className="relative overflow-hidden" style={{ background: raysBackground }}>
      {/* The sun, rising from the bottom edge. */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 -translate-x-1/2 bottom-0 rounded-t-full"
        style={{ background: SUN, width: "min(760px, 92vw)", height: "min(380px, 46vw)" }}
      />

      <div className="relative max-w-5xl mx-auto px-5 md:px-10 pt-8 md:pt-16 pb-24 md:pb-40">
        <div className="bg-white rounded-3xl shadow-[0_18px_50px_rgba(31,26,23,0.18)] p-6 md:p-10 grid md:grid-cols-[1.1fr_1fr] gap-8 md:gap-10 items-center">
          <div className="order-2 md:order-1">
            <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-4" style={{ color: "var(--color-orange-ink)" }}>
              {c.title}
            </p>
            <h1 className="text-[30px] md:text-[40px] font-bold tracking-tight leading-tight mb-4" style={{ color: "var(--color-ink)" }}>
              {failed ? "That link didn't open the class" : "Your class opens with your own link"}
            </h1>

            {failed ? (
              <p className="text-[16px] md:text-[17px] leading-relaxed mb-5" style={{ color: "var(--color-ink)" }}>
                Some email apps break a long link in two. Open it again straight from the email, or copy the whole link into your browser. If it still won&apos;t open, we&apos;ll send you a fresh one.
              </p>
            ) : library ? (
              <p className="text-[16px] md:text-[17px] leading-relaxed mb-5" style={{ color: "var(--color-ink)" }}>
                If you took this class on Amy&apos;s old course site, it lives here now. Look for the email from Amy with your class link. Open it once and the class stays open on that device.
              </p>
            ) : (
              <p className="text-[16px] md:text-[17px] leading-relaxed mb-5" style={{ color: "var(--color-ink)" }}>
                Your class link is in the email you got when you joined. Open it once and the class stays open on that device.
              </p>
            )}

            <ul role="list" aria-label="About your class link" className="flex flex-wrap gap-2 mb-7">
              {chips.map((f) => (
                <li key={f} className="text-[14px] font-semibold rounded-full px-3 md:px-4 py-1 md:py-1.5" style={{ background: "var(--color-orange-light)", color: "var(--color-ink)" }}>
                  {f}
                </li>
              ))}
            </ul>

            <a href={mailto} className="cta-primary inline-block text-center w-full md:w-auto md:min-w-[260px]">
              Email us for your link
            </a>
            <p className="text-[14px] leading-relaxed mt-4" style={{ color: "var(--color-ink-soft)" }}>
              Or write to{" "}
              <a href="mailto:help@amytangerine.com" className="underline underline-offset-2" style={{ color: "var(--color-orange-ink)" }}>
                help@amytangerine.com
              </a>{" "}
              with the email you {library ? "took the class with" : "ordered with"}, and we&apos;ll send it again.
            </p>

            {onSale && c.sales ? (
              <p className="text-[14px] leading-relaxed mt-4" style={{ color: "var(--color-ink-soft)" }}>
                Not in the class yet?{" "}
                <Link href={c.sales.path} className="underline underline-offset-4 font-semibold" style={{ color: "var(--color-teal-ink)" }}>
                  See the class
                </Link>
                .
              </p>
            ) : null}
          </div>

          <div className="order-1 md:order-2">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                className="object-cover"
                style={{ objectPosition: photo.position ?? "50% 50%" }}
                sizes="(min-width: 768px) 440px, 92vw"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
