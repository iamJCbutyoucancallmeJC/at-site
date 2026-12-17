// The public face of a free class (t2499): cover, Amy's pitch, one email field.
// Rendered at the class's public page (/free-guide, /creative-handbook) and as
// the locked view of /classes/<slug> for a free class, so an old or shared class
// link without the cookie still lands on a way in.

import Image from "next/image"
import type { ClassDef } from "@/lib/classes"
import FreeClassSignup from "@/components/class/free-class-signup"

export default function FreeClassLanding({ c, as = "h1" }: { c: ClassDef; as?: "h1" | "h2" }) {
  const free = c.free
  if (!free) return null
  const Title = as
  return (
    <section className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-10 md:gap-14 items-center">
      <div className="mx-auto w-full max-w-[340px]">
        <Image
          src={free.cover}
          alt={`${c.title} cover`}
          width={700}
          height={906}
          priority
          className="w-full h-auto rounded-sm shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
        />
      </div>
      <div className="text-center md:text-left">
        <p className="text-[12px] uppercase tracking-[0.2em] font-semibold mb-3" style={{ color: "var(--color-orange-ink)" }}>
          {free.kicker}
        </p>
        <Title className="text-[30px] md:text-[40px] font-bold leading-[1.1] tracking-tight mb-3" style={{ color: "var(--color-ink)" }}>
          {c.title}
        </Title>
        <p className="text-[17px] leading-relaxed mb-6" style={{ color: "var(--color-ink-soft)" }}>
          {c.tagline}
        </p>
        <div className="space-y-4 mb-8">
          {free.pitch.map((p) => (
            <p key={p} className="text-[16px] leading-relaxed" style={{ color: "var(--color-ink)" }}>
              {p}
            </p>
          ))}
        </div>
        <div className="max-w-md mx-auto md:mx-0">
          <FreeClassSignup slug={c.slug} source={free.source} button={free.button} />
          <p className="mt-3 text-[13px] leading-relaxed" style={{ color: "var(--color-ink-soft)" }}>
            Free when you join Amy&apos;s newsletter. It opens right here, and you can leave the list any time.
            Been here before? Enter the same email and you&apos;re back in.
          </p>
        </div>
      </div>
    </section>
  )
}
