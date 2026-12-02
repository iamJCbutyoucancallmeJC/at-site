// Homepage — design finish, Phases 0 + 1 + 3 (2026-10-25; design system "Amy Tangerine",
// section "Upgrade plan"). The mural photograph carries the hero with nothing on it; the
// headline and Shop now sit in a white card under it (JC 10/25: a pill between the SHINE /
// BRIGHT curbs read as part of the photo; B-treatment card, below the picture, curbs whole).
// White wall + paper sections instead of the orange strip / teal band / orange panel;
// section titles are real h2s in sentence case (SectionHeader); Happy Mail is a card with a
// real envelope right after the categories; New arrivals is a grid; one email card.
// Hero image: /images/hero/homepage-hero.jpg, anchored at the bottom so the curbs stay in frame.

import Image from "next/image"
import type { Metadata } from "next"
import KeepUpCard from "@/components/keep-up-card"
import SectionHeader from "@/components/section-header"
import PromoCard from "@/components/promo-card"
import FromTheJournal from "@/components/blog/from-the-journal"
import { HM_RECENT_ENVELOPES } from "@/lib/happy-mail-content"
import PageEngagementTracker from "@/components/page-engagement-tracker"
import TrackableLink from "@/components/trackable-link"
import ProductCard from "@/components/product-card"
import { getAllProducts } from "@/lib/shopify"
import { isDigitalProduct, isSubscriptionProduct } from "@/lib/product-state"
import { getVisitorCountry } from "@/lib/geo"

// Dynamic rendering: new-arrivals section varies by visitor country (Markets-scoped products).
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

const CATEGORIES = [
  // Stickers tile: swapped 2026-05-28 (prior was hearthealinghappiness-sticker-book which is sold out qty -2).
  // Washi sticker book has qty 90 + is in-genre.
  { name: "Stickers", href: "/shop?category=stickers", img: "/images/products/washistickerbook-preorder/1.jpg" },
  // Stamps tile: swapped 2026-05-28 from moody2stamp4x6 (qty 0) to Squeeze the Day (qty 26).
  // Tile links to /shop?category=stamps; image is purely category visual.
  { name: "Stamps", href: "/shop?category=stamps", img: "/images/products/squeezethedaystamp4x6/1.jpg" },
  { name: "Happy Mail", href: "/happy-mail", img: "/images/homepage/happy-mail-category.jpg" },
]

// New arrivals (design critic F49, 2026-12-02). The rail used to be a hand list of six picked
// 2026-05-28; by 12/02 all six had sold out, so the home showed four SOLD OUT tiles over 28
// products a person could buy (the F38 in-stock-first sort had nothing left to lift). Now the
// picks below lead when they can be bought, a sold-out pick drops out, and the rest of the four
// fill from the newest products that can be bought, so the rail cannot empty out again.
// Picks 12/02: the two collaborations the Journal announces (Archival Ink with Ranger, Oct 23;
// Sakuralala, Nov 9). Edit to swap; an empty list means newest-first only.
const NEW_ARRIVAL_PICKS = [
  "archival-ink-mini-kit-1",
  "adventure-abcs-stamp-set-4x6-sakuralala-collab",
  "archival-ink-mini-kit-2",
  "adventure-tags-stamp-set-4x6-sakuralala-collab",
]

// Instagram grid: 5 hand-picked posts from @amytangerine (Amy-curated 2026-05-28).
// Phones show four (2x2; the fifth tile is hidden below sm so no tile sits alone);
// a sixth from Amy makes it 2x3 on phones and six across on desktop.
// Static download pattern -- tiles link out to instagram.com/amytangerine but images are
// local files. Real-feed integration (Meta Graph API or third-party widget) is a separate
// post-launch project. To refresh: pull new images, replace files in /images/homepage/ig/,
// update this array. Order is Amy's order.
const IG_IMAGES = [
  "/images/homepage/ig/ig1-C5otcs.jpg",  // Apr 11 2024 "Hello sunshine" carousel
  "/images/homepage/ig/ig2-CukrsP.jpg",  // Jul 11 2023 Katherine Center "Hello Stranger" launch
  "/images/homepage/ig/ig3-Ckl4VJ.jpg",  // Nov 05 2022 Dwell Magazine home feature
  "/images/homepage/ig/ig4-DY0emU.jpg",  // May 26 2026 "permission to play" supplies
  "/images/homepage/ig/ig5-DYYTU4.jpg",  // May 16 2026 Bluey & Mickey pop-up
]

export default async function HomePage() {
  const country = await getVisitorCountry()
  const allProducts = await getAllProducts(country)
  const productMap = new Map(allProducts.map((p) => [p.handle, p]))
  // Four ProductCard v2 tiles (design finish, Phase 2, 2026-11-10): the same card as the
  // shop grid, Add to cart included. A rail product can be bought and ships: no downloads,
  // no subscriptions (Happy Mail has its own card above); getAllProducts already leaves
  // out classes and gift products.
  const railable = (p: (typeof allProducts)[number]) =>
    p.availableForSale && !isDigitalProduct(p) && !isSubscriptionProduct(p)
  const picks = NEW_ARRIVAL_PICKS.flatMap((handle) => {
    const p = productMap.get(handle)
    return p && railable(p) ? [p] : []
  })
  const pickIds = new Set(picks.map((p) => p.id))
  const newest = allProducts
    .filter((p) => railable(p) && !pickIds.has(p.id))
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
  const newArrivals = [...picks, ...newest].slice(0, 4)

  const latestEnvelope = HM_RECENT_ENVELOPES[0] ?? { month: "April 2026", img: "/images/happy-mail/envelopes/2026-04.jpg" }

  return (
    <main>
      <PageEngagementTracker page="homepage" />

      {/* ── Hero: the photograph, nothing on it ── */}
      {/* Phones show the whole frame (16:9) so SHINE and BRIGHT both stay in the picture;
          a portrait crop of this photo always loses one curb. Desktop keeps the 80vh crop. */}
      <section className="relative w-full aspect-video md:aspect-auto md:h-[80vh] overflow-hidden">
        <Image
          src="/images/hero/homepage-hero.jpg"
          alt="Amy Tangerine in front of the Shine Bright mural"
          fill
          priority
          className="object-cover"
          style={{ objectPosition: "50% 88%" }}
          sizes="100vw"
        />
      </section>

      {/* ── Hero card: the line and the one button, on the page, not the picture ── */}
      <section className="px-4 md:px-10 pt-4 md:pt-6">
        <div
          className="rounded-2xl shadow-lift p-6 md:px-10 md:py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5 md:gap-8"
          style={{ background: "var(--color-white)" }}
        >
          <h1
            className="text-[28px] md:text-[40px] font-bold leading-[1.05] tracking-[-0.02em] max-w-[560px]"
            style={{ color: "var(--color-ink)" }}
          >
            Craft supplies for a colorful life.
          </h1>
          <TrackableLink
            href="/shop"
            event="hero_cta_click"
            eventData={{ cta_text: "Shop now", destination: "/shop", page: "homepage" }}
            className="cta-primary w-full md:w-auto shrink-0"
          >
            Shop now
          </TrackableLink>
        </div>
      </section>

      {/* ── Shop by category ── */}
      <section className="px-4 md:px-10 pt-12 md:pt-16 pb-6 md:pb-8">
        <SectionHeader title="Shop by category" />
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {CATEGORIES.map((cat) => (
            <TrackableLink
              key={cat.name}
              href={cat.href}
              event="category_click"
              eventData={{ category_name: cat.name, page: "homepage" }}
              className="group block min-w-0"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: "var(--color-paper)" }}>
                <Image
                  src={cat.img}
                  alt=""
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 33vw, 30vw"
                />
              </div>
              {/* Label under the tile (design critic F13 moved it onto a bar; Phase 3
                  takes it off the photograph altogether). */}
              <p className="mt-2 md:mt-3 text-[14px] md:text-[18px] font-semibold leading-tight" style={{ color: "var(--color-ink)" }}>
                {cat.name}
              </p>
            </TrackableLink>
          ))}
        </div>
      </section>

      {/* ── Happy Mail: the headline, right after the categories ── */}
      <section className="px-4 md:px-10 pt-6 md:pt-8 pb-12 md:pb-16">
        <PromoCard
          tone="pink"
          eyebrow="Monthly subscription"
          title="Every month, a letter from Amy."
          text="An envelope filled with stickers, die cuts, and a note about what she's making. Starting at $13/month."
          cta={{
            href: "/happy-mail",
            label: "Subscribe",
            event: "hero_cta_click",
            eventData: { cta_text: "Happy Mail card Subscribe", destination: "/happy-mail", page: "homepage" },
          }}
          // The newest month scripts/add-hm-envelope.mjs added, so the card follows the series.
          image={{ src: latestEnvelope.img, alt: `The ${latestEnvelope.month} Happy Mail envelope and what came in it` }}
        />
      </section>

      {/* ── New arrivals ── */}
      <section className="px-4 md:px-10 py-12 md:py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
        <SectionHeader title="New arrivals" link={{ href: "/shop", label: "See all" }} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {newArrivals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              href={`/shop/${product.handle}`}
              source="new-arrivals"
              page="homepage"
              sizes="four"
            />
          ))}
        </div>
      </section>

      {/* ── From the Journal (Phase 4): the Journal's own card, three newest posts ── */}
      <section className="px-4 md:px-10 py-12 md:py-16 border-t" style={{ borderColor: "var(--color-border)" }}>
        <FromTheJournal page="homepage" />
      </section>

      {/* ── Sunshine & Rainbows (Amazon): the one off-site door, as a paper card ── */}
      <section className="px-4 md:px-10 pb-12 md:pb-16">
        <PromoCard
          eyebrow="On Amazon"
          title="Sunshine & Rainbows"
          text="Amy's new traveler's notebook, now available on Amazon."
          button="secondary"
          cta={{
            href: "/amzn/book",
            label: "Get it on Amazon",
            event: "product_click",
            eventData: { product_name: "Sunshine & Rainbows Traveler's Notebook", source_section: "spotlight", page: "homepage" },
          }}
          image={{ src: "/images/homepage/sunshine-rainbows-spotlight.jpg", alt: "Sunshine & Rainbows Traveler's Notebook by Amy Tangerine", position: "top" }}
        />
      </section>

      {/* ── About + Keep up, on paper ── */}
      <section
        className="px-4 md:px-10 py-12 md:py-16 border-y"
        style={{ background: "var(--color-paper)", borderColor: "var(--color-border)" }}
      >
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="min-w-0">
            <SectionHeader title="About Amy" className="mb-3" />
            <p className="text-[16px] leading-relaxed max-w-[42rem]" style={{ color: "var(--color-ink)" }}>
              Amy Tan is an author, designer, and creative entrepreneur on a mission to
              inspire others to craft a life they love. From stickers to workshops to her
              monthly Happy Mail, everything she creates is meant to add a little color
              to your day.
            </p>
            <TrackableLink
              href="/about"
              event="footer_click"
              eventData={{ link_text: "About Amy Read more", page: "homepage" }}
              className="inline-block mt-3 text-[16px] font-semibold underline underline-offset-[3px] hover:text-ink transition-colors"
              style={{ color: "var(--color-orange-ink)" }}
            >
              Read more
            </TrackableLink>
          </div>
          <KeepUpCard sourcePage="homepage" layout="panel" id="newsletter" />
        </div>
      </section>

      {/* ── Instagram ── */}
      <section className="pt-12 md:pt-16">
        <div className="px-4 md:px-10">
          <SectionHeader title="@amytangerine" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
          {IG_IMAGES.map((src, i) => (
            <TrackableLink
              key={i}
              href="https://instagram.com/amytangerine"
              event="external_link"
              eventData={{ destination: "instagram", source_page: "homepage", position: i }}
              className={`relative aspect-square overflow-hidden group block${i === 4 ? " hidden sm:block" : ""}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src={src}
                alt="Amy Tangerine on Instagram"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
            </TrackableLink>
          ))}
        </div>
      </section>
    </main>
  )
}
