// Class registry (t1102, Classes v1). One row per class sold on the site.
//
// A class is a Shopify product (classes-on-site-scope-2026-08-11.md, v1 shape
// item 1). This file is the join between the product and the delivery surface
// at /classes/[slug]: the orders-create webhook matches a paid line item to a
// row here, mints an access token for that (class, order) pair, and the gated
// pages read the same row to know when each day unlocks.
//
// Matching is by Shopify product id OR by SKU prefix, so Amy can create the
// real product in Admin and we only have to record its id here; until then a
// SKU that starts with `CLASS-<SLUG>` is enough.
//
// No secrets here; safe to import from either side. Day CONTENT lives in
// content/classes/<slug>.ts (server-only), not in this registry.

export type ClassDef = {
  slug: string
  title: string
  // Numeric Shopify product ids (not GIDs) that grant access. Several ids so a
  // staging product and the real product can both point at one class.
  productIds: number[]
  // Any line item whose SKU starts with this also grants access.
  skuPrefix: string
  // First day unlocks on this calendar date in Amy's time zone (Los Angeles).
  // Day n unlocks at 00:00 local on startDate + (n - 1) days.
  startDate: string // YYYY-MM-DD
  days: number
  // A one-line promise shown above the day list.
  tagline: string
  // "daily" (the default): one day unlocks per calendar day from startDate, each
  // with a journal prompt (Glimmers). "library": a self-paced class moved over
  // from Kajabi (kajabi-shutdown-plan.md section 4, t2495): every lesson is open
  // at once, the units read "Lesson", and there is no prompt field, no Today
  // chip and no question box (nobody is answering one for an old class).
  format?: "daily" | "library"
  // Container videos (Bunny Stream GUIDs; scripts/bunny-upload.mjs prints them).
  // welcome plays on the class home; walkthrough is linked from "How the class works".
  welcomeVideo?: string
  walkthroughVideo?: string
  // The mid-month Q&A: Amy answers the questions from the box on camera and the
  // video plays on the class home under the box once this is set (t1651).
  qaVideo?: string
  // The public "the class is open" video (script 1), on the sales page. Same Bunny
  // library, signed server-side like the class clips; nothing goes to YouTube.
  openVideo?: string
  // A FREE class given for a newsletter signup (t2499: the Lift Your Creative
  // Spirits guide, moved off Kajabi). Its public page at
  // `path` and its locked view show one email field (components/class/free-class-signup);
  // POST /api/free-class subscribes the address to Amy's Klaviyo newsletter list
  // with signup_source = `source`, mints the class link keyed to the address, and
  // the browser follows it. The same address always gets the same link, so a
  // returning reader just signs up again. No product, no order.
  free?: {
    path: string // the public page, e.g. "/free-guide"
    source: string // Klaviyo signup_source
    kicker: string // small line above the title on the public page
    pitch: string[] // paragraphs on the public page, Amy's words
    cover: string // /public image of the cover
    button: string
  }
  // A real photo of the class's own work, on the page someone without a class link
  // sees (components/class/class-locked.tsx). Shown 4:3; position is the CSS
  // object-position that keeps the subject in frame. Every class, present and
  // future, gets that page (JC 12/17); give a new class its own photo here, or it
  // shows the default photo of Amy.
  photo?: { src: string; alt: string; position?: string }
  // The public sales page for the class (app/<path>/page.tsx reads this row).
  // A library class carried over for past students has none: no page, no checkout.
  sales?: {
    path: string // e.g. "/glimmers"
    // false = the page 404s on production until the on-sale commit flips it.
    // Preview deploys and the dev server always render it, for Amy's read.
    live: boolean
    onSaleDate: string // YYYY-MM-DD; shown while the product is not yet purchasable
    // Storefront handle of the product the Join button buys. The page shows the
    // live Storefront price when the product is published; `price` is the
    // ruled price it shows until then.
    productHandle: string
    price: number // USD
    // The /shop lead tile and the teal header button. They show while the class is
    // live unless this says false; the sales page itself stays up either way, so
    // links in old emails and posts still land (see classPromoted).
    promoted?: boolean
  }
}

export const CLASSES: ClassDef[] = [
  {
    slug: "glimmers",
    title: "Glimmers and Gratitude",
    // 10283136188736: staging product "Glimmers and Gratitude (class, staging)",
    // DRAFT, created 2026-09-23 for the auth spike; the TEST1 order is on it.
    // 15428447371584: the real product "Glimmers and Gratitude", $45, SKU
    // CLASS-GLIMMERS-2026, created DRAFT 2026-10-15 (scripts/create-class-product.mjs);
    // scripts/class-go-live.mjs glimmers --open puts it on sale.
    productIds: [10283136188736, 15428447371584],
    skuPrefix: "CLASS-GLIMMERS",
    // Day 1 is Sunday November 1 (class-one scope 9/16, blessed by Amy 9/23).
    // Before that, every day shows its unlock date on production. To walk the
    // whole class early, set CLASS_ALL_DAYS_OPEN=1 off production (see allDaysOpen).
    startDate: "2026-11-01",
    days: 30,
    tagline: "Thirty days of noticing the small good things, one prompt a day.",
    photo: { src: "/images/classes/glimmers-amy-journal.jpg", alt: "Amy in her studio, holding her Glimmers and Gratitude journal", position: "50% 30%" },
    // Bunny GUIDs from scripts/bunny-upload.mjs, kept in env so a re-upload is an
    // env change, not a deploy.
    welcomeVideo: process.env.GLIMMERS_WELCOME_VIDEO_ID || undefined,
    walkthroughVideo: process.env.GLIMMERS_WALKTHROUGH_VIDEO_ID || undefined,
    qaVideo: process.env.GLIMMERS_QA_VIDEO_ID || undefined,
    openVideo: process.env.GLIMMERS_OPEN_VIDEO_ID || undefined,
    sales: {
      path: "/glimmers",
      live: true, // on sale 10/29 at Amy's yes (thread "Glimmers this week"), with class-go-live --open
      onSaleDate: "2026-10-30", // the target once Amy says yes (10/29); was 10/26 before the hold
      productHandle: "glimmers-and-gratitude",
      price: 45,
      promoted: false, // the November class is over: tile and header button down (JC 12/8); /glimmers stays
    },
  },
  {
    // Kajabi's "A Modern Take on Brush Lettering" (course 26340, 772 members on 10/27),
    // rebuilt from the 10/27 archive for past students (t2495). Not for sale: no
    // product, no sales page. Access is a link minted per Kajabi member row
    // (scripts/class-mint-link.mjs), sent with the move email (t2492). The SKU
    // prefix is reserved in case Amy later sells it as a Shopify product.
    slug: "brush-lettering",
    title: "A Modern Take on Brush Lettering",
    productIds: [],
    skuPrefix: "CLASS-BRUSH-LETTERING",
    startDate: "2016-01-01", // unused for a library; every lesson is open
    days: 7,
    format: "library",
    tagline: "Seven lessons, about an hour of video, and the workbook. Every lesson is open; go at your own pace.",
    photo: { src: "/images/classes/brush-lettering-cover.jpg", alt: "A watercolor palette beside a card lettered The Creative Life: brush lettering" },
  },
  {
    // Kajabi's "Fresh Takes on Traveler's Notebooks" (course 521251, 375 members on
    // 10/27; it promised lifetime access), rebuilt from the 10/27 archive for past
    // students (t2496). Not for sale: no product, no sales page. Access is a link
    // minted per student (scripts/class-mint-link.mjs fresh-takes --csv ...), sent
    // with the move email (t2492). The SKU prefix is reserved in case Amy sells it.
    slug: "fresh-takes",
    title: "Fresh Takes on Traveler's Notebooks",
    productIds: [],
    skuPrefix: "CLASS-FRESH-TAKES",
    startDate: "2020-01-01", // unused for a library; every lesson is open
    days: 21,
    format: "library",
    tagline: "Twenty-one lessons in three modules, three hours of video, the sketches and seven printables. Every lesson is open; go at your own pace.",
    photo: { src: "/classes/fresh-takes/l11-04.jpg", alt: "A traveler's notebook spread with a camera, tickets and colorful paper", position: "50% 50%" },
  },
  {
    // Kajabi's "The Creative Life: Documented" (course 3442, 320 members on 10/27),
    // Amy and Jamie Waters' class, rebuilt from the 10/27 archive for past students
    // (t2497). Not for sale: no product, no sales page. Access is a link minted per
    // student (scripts/class-mint-link.mjs creative-life-documented --csv ...), sent
    // with the move email (t2492). The SKU prefix is reserved in case Amy sells it.
    slug: "creative-life-documented",
    title: "The Creative Life: Documented",
    productIds: [],
    skuPrefix: "CLASS-CREATIVE-LIFE-DOCUMENTED",
    startDate: "2015-01-01", // unused for a library; every lesson is open
    days: 5,
    format: "library",
    tagline: "Amy and Jamie Waters' five chapters: a short video for each, about 21 minutes in all, and a 14-page booklet of projects, prints and homework. Every lesson is open; go at your own pace.",
    photo: { src: "/classes/creative-life-documented/l01-01.jpg", alt: "The chapter 1 projects laid out on a white table: a traveler's notebook, a planner, a scrapbook layout and watercolors" },
  },
  {
    // Kajabi's "Your Brightest Year Yet Workshop" (course 297896, 176 members on 10/27),
    // Amy's January 2020 six-week workshop, rebuilt from the 10/27 archive for past
    // students (t2498). Not for sale: no product, no sales page. Access is a link minted
    // per student (scripts/class-mint-link.mjs brightest-year-yet --csv ...), sent with
    // the move email (t2492). Its alumni are also on Klaviyo list RPB53v for Brightest
    // Month marketing; that list is not access. The SKU prefix is reserved.
    slug: "brightest-year-yet",
    title: "Your Brightest Year Yet",
    productIds: [],
    skuPrefix: "CLASS-BRIGHTEST-YEAR-YET",
    startDate: "2020-01-01", // unused for a library; every lesson is open
    days: 24,
    format: "library",
    tagline: "Six weeks, six colors, one rainbow traveler's notebook: seven videos, about two and a half hours, the photos of every page and twenty-two printables. Every lesson is open; go at your own pace.",
    photo: { src: "/classes/brightest-year-yet/l23-01.jpg", alt: "Amy's rainbow traveler's notebook, open to The future looks bright", position: "50% 50%" },
  },
  {
    // Amy's free guide from the Kajabi opt-in page /free-guide (form 350934), the one
    // Linktree and the YouTube About page link (t2499). One lesson: the 8-page PDF.
    slug: "lift-your-creative-spirits",
    title: "Lift Your Creative Spirits",
    productIds: [],
    skuPrefix: "CLASS-LIFT-YOUR-CREATIVE-SPIRITS",
    startDate: "2020-01-01", // unused for a library
    days: 1,
    format: "library",
    tagline: "5 bold acts of creativity you can do right now.",
    free: {
      path: "/free-guide",
      source: "free-guide",
      kicker: "A free guide",
      pitch: [
        "Need a boost of creativity? Are you feeling unengaged and uninspired creatively?",
        "The Lift Your Creative Spirits guide is full of actionable steps, journaling and creative prompts and printables to help get your creative juices flowing again.",
      ],
      cover: "/classes/lift-your-creative-spirits-cover.jpg",
      button: "Get the guide",
    },
  },
]

export function isLibrary(c: ClassDef): boolean {
  return c.format === "library"
}

// What one unit of the class is called on the page.
export function unitLabel(c: ClassDef): "Day" | "Lesson" {
  return isLibrary(c) ? "Lesson" : "Day"
}

export function getClass(slug: string): ClassDef | null {
  return CLASSES.find((c) => c.slug === slug) ?? null
}

// Whether the class gets the /shop lead tile and the header button: live, and not
// taken down with `promoted: false`.
export function classPromoted(c: ClassDef | null): boolean {
  return !!c && !!c.sales && c.sales.live && c.sales.promoted !== false
}

// Which class (if any) a Shopify order line item unlocks.
export function classForLineItem(item: { product_id?: number | null; sku?: string | null }): ClassDef | null {
  const pid = item.product_id ?? null
  const sku = (item.sku ?? "").toUpperCase()
  for (const c of CLASSES) {
    if (pid !== null && c.productIds.includes(pid)) return c
    if (sku && sku.startsWith(c.skuPrefix.toUpperCase())) return c
  }
  return null
}

// True on the live site (Vercel production). Preview deploys and the dev
// server are "not production": the places the class is walked before it opens.
export function isProductionDeploy(): boolean {
  return process.env.VERCEL_ENV === "production"
}

// Off production, CLASS_ALL_DAYS_OPEN=1 opens every day of every class so the
// whole thing can be walked before its start date (the preview deploy and the
// dev server carry the variable; production never honors it, whatever is set).
export function allDaysOpen(): boolean {
  return process.env.CLASS_ALL_DAYS_OPEN === "1" && !isProductionDeploy()
}

// Whether the class's public sales page renders here: always off production,
// and on production only once the row says live.
export function salesPageVisible(c: ClassDef): boolean {
  if (!c.sales) return false
  return c.sales.live || !isProductionDeploy()
}

// Calendar date (YYYY-MM-DD) in Los Angeles for a given instant.
export function laDate(at: Date = new Date()): string {
  // en-CA gives YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at)
}

// Calendar date (YYYY-MM-DD) in any IANA zone. A missing or malformed zone
// falls back to Los Angeles instead of throwing, so a bad header can never
// take a class page down.
export function zonedDate(timeZone: string, at: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(at)
  } catch {
    return laDate(at)
  }
}

function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number)
  const t = Date.UTC(y, m - 1, d + n)
  return new Date(t).toISOString().slice(0, 10)
}

// The date day n unlocks (YYYY-MM-DD, Los Angeles calendar).
export function unlockDate(c: ClassDef, day: number): string {
  return addDays(c.startDate, day - 1)
}

// Whether day n is open for a student whose own calendar reads viewerDate
// (YYYY-MM-DD). Days are compared as calendar strings.
//
// THE STUDENT'S OWN DATE IS THE GATE, not Amy's (JC ruled 2026-11-03). The
// class shipped gating on midnight Pacific, and on launch night a student
// three hours ahead wrote into the question box: "it is 2am November 1st for
// me. I tried clicking on Nov 1st and nothing happened." Her calendar said the
// date, the page said locked, and a locked day renders as a plain span rather
// than a link, so clicking it did nothing and explained nothing. 113 of the
// measurable 170 users sat east of Pacific and hit that window every day;
// the nine Australians were effectively a day behind for the whole month.
//
// Day n now opens at local midnight wherever the student is. The cost is that
// Sydney reaches day n about nineteen hours before Los Angeles, which for one
// prompt a day in a paper journal is not a cost.
export function isDayOpenOn(c: ClassDef, day: number, viewerDate: string): boolean {
  if (day < 1 || day > c.days) return false
  if (isLibrary(c) || allDaysOpen()) return true
  return viewerDate >= unlockDate(c, day)
}

// Pacific-time gate: the fallback for callers with no request context. Prefer
// isDayOpenOn with viewerDate() from lib/class-viewer.
export function isDayOpen(c: ClassDef, day: number, at: Date = new Date()): boolean {
  return isDayOpenOn(c, day, laDate(at))
}

export function formatUnlockDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)))
}
