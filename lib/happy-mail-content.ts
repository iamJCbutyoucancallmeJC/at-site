// Shared Happy Mail content — single source of truth for the /happy-mail landing
// AND the /shop/happy-mail PDP (rebuilt 2026-05-30). Extracted from
// app/happy-mail/happy-mail-client.tsx so the two surfaces never drift.
//
// ⚠️ The FAQ_ITEMS copy is t658-locked subscription policy wording (JC+Amy).
// Edit it here only; both surfaces import from this file. When a centralized FAQ
// page is built, pull FAQ_ITEMS out of the PDP/landing and point everything here.

import hmPolicy from "@/lib/hm-policy.json"

// [t1307, ledger P3] The stated cutoff in the first-envelope FAQ answer (US and IHM) comes from
// lib/hm-policy.json, the same file components/first-envelope-promise.tsx reads. Generated
// from the Happy Mail month policy record by hm-policy-sync.py; never edit the day by hand.
// Wording is the t658-locked sentence with the day filled in.
function ordinal(n: number): string {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return `${n}th`
  return `${n}${({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`
}
const STATED_CUTOFF = ordinal(hmPolicy.stated_cutoff_day)
const FIRST_ENVELOPE_ANSWER = `Order by the ${STATED_CUTOFF} and this month's envelope is yours. After the ${STATED_CUTOFF}, you're in for next month's. It's a real envelope we mail once a month, so there's a cutoff to make the mail run.`

// Recharge customer portal login. ONE HOME: /happy-mail/update-card imports this too.
// There is no deep-linkable portal URL: post-login paths are customer-hash + session-token
// specific, hash-less paths 404, and ?redirect_url= is ignored (tested live 2026-08-20; see
// vault Customer Experience/recharge-customer-portal-ui-2026-06-18.md). This login URL is the
// only stable address we can publish, so any cancel/card directions must spell out the
// in-portal steps in words.
// 2026-09-09 (t1428): branded domain. The myshopify URL 301s here anyway (verified 8/31 and
// 9/9); to a confused subscriber "q9x1sj-hc.myshopify.com" reads like a phishing redirect while
// shop.amytangerine.com is the domain their account already lives on.
export const HM_PORTAL_LOGIN_URL = "https://shop.amytangerine.com/tools/recurring/login"

export const HM_VARIANT_MONTHLY_GID =
  process.env.NEXT_PUBLIC_HM_VARIANT_MONTHLY_GID ?? "gid://shopify/ProductVariant/51926357311808"
// t764 cutover 2026-06-23: US 6mo migrated flat-price -> per-delivery model.
// New $12 variant 52363362861376 + new plan (selling plan 693674672448) whose fixed
// policy = $12 x6 = $72. The main /happy-mail buy attaches HM_SELLING_PLAN_6MO, so the
// plan's $72 policy governs (the bare $12 variant price is never charged on that path).
// Old variant 51998971068736 + old plan 693625356608 stay live for the finite riders
// aging out on the old flat plan. (Layer 2 already repointed the 13 recurring subs.)
export const HM_VARIANT_6MONTH_GID =
  process.env.NEXT_PUBLIC_HM_VARIANT_6MONTH_GID ?? "gid://shopify/ProductVariant/52363362861376"
export const HM_SELLING_PLAN_1MO =
  process.env.NEXT_PUBLIC_HM_SELLING_PLAN_1MO ?? "gid://shopify/SellingPlan/693610938688"
export const HM_SELLING_PLAN_6MO =
  process.env.NEXT_PUBLIC_HM_SELLING_PLAN_6MO ?? "gid://shopify/SellingPlan/693674672448"

export const HM_PRICE_MONTHLY = 13
export const HM_PRICE_6MONTH = 72

export type HmPlan = "monthly" | "6-month"

export const HM_BOX_CONTENTS = [
  { label: "Sticker sheet", body: "Exclusive, before anyone else", img: "/images/happy-mail/sticker-sheet.jpg" },
  { label: "Die cuts", body: "New designs every month", img: "/images/happy-mail/die-cuts.jpg" },
  { label: "A note from Amy", body: "What she's making, what she loves", img: "/images/happy-mail/note-from-amy.jpg" },
  { label: "What's inside", body: "Everything that comes each month", img: "/images/happy-mail/whats-inside.jpg" },
]

// Recent envelopes: one entry per month, newest first, from Amy's flat-lay photos.
// The /happy-mail "Recent envelopes" strip (anchor #inside) renders only when
// this has entries. Welcome letter 3 (Klaviyo flow Smbfkz) links there, so keep
// at least the last three months once photos exist. Never use a stock or
// product-render image here: the point is what actually went out.
export type HmEnvelope = { month: string; img: string; caption?: string }
export const HM_RECENT_ENVELOPES: HmEnvelope[] = [
  { month: "November 2026", img: "/images/happy-mail/envelopes/2026-11.jpg" },
  { month: "July 2026", img: "/images/happy-mail/envelopes/2026-07.jpg" },
  { month: "April 2026", img: "/images/happy-mail/envelopes/2026-04.jpg" },
  { month: "March 2026", img: "/images/happy-mail/envelopes/2026-03.jpg" },
]

// Testimonials — REAL subscribers, verbatim from their own emails to hello@.
// Replaced the four fabricated placeholders on 2026-08-04.
//
// Rules before touching this array (full policy: vault
// "A5 Job/Linslow/Clients/Amy Tangerine/testimonials.md"):
//   - Words must be genuine and verbatim. Trimming for length is fine and is
//     marked with an ellipsis. Never compose, paraphrase, merge two customers,
//     or invent a name or city.
//   - Display at first name + last initial. That tier needs no permission ask.
//   - Cities come from the Shopify customer record, not from the email.
//   - Anyone with a material connection to Amy (friend, collaborator, paid
//     partner, featured contributor) does NOT go in here anonymized.
// Eight cards so the 1/2/4-up grid fills its rows. The full pool, with message
// ids and the per-channel sweep, is the vault's AT testimonials registry
// (testimonials.md, "2026-11-01 sweep").
export const HM_TESTIMONIALS = [
  {
    // Mary Lou Pollock, 2026-10-31, reply to the 10/9 "Your official permission
    // slip to play" newsletter; the one Amy forwarded asking for fan mail like it.
    quote: "I wanted to tell you how much I look forward to my Happy Mail, and your words of wisdom every month. In this insane world we live in, seeing your envelope in the mailbox always makes me smile.",
    name: "Mary Lou P.",
    location: "Rochester, NY",
  },
  {
    // Cindi Peterson, 2026-10-21, "Yes! And..." to hello@ about the October envelope.
    quote: "Happy Mail does just that. Brings some happy in the mail. I love getting the email saying I’ve been charged for it, because that signals me to watch my mail for permission to play again soon!",
    name: "Cindi P.",
    location: "Whittier, CA",
  },
  {
    // Mary Tomkins, 2026-06-14, after CS fixed her card + shipping address.
    quote: "It's truly such a happy day when I get the mail and it's there... to get such a little treasure each month is something you couldn't have prepared me for! It's the best!",
    name: "Mary T.",
    location: "Los Angeles, CA",
  },
  {
    // Melissa Lima, 2026-07-29, "Your Happy Mail card needs an update" thread.
    quote: "I absolutely love getting your happy mail and am completely obsessed with it!",
    name: "Melissa L.",
    location: "McAllen, TX",
  },
  {
    // Sara Acosta, 2026-06-20, asking for the June note that was missing from her
    // envelope. The ask in between is trimmed.
    quote: "I've been loving my Happy Mail subscription! ... I very much look forward to your words of peace and inspiration!",
    name: "Sara A.",
    location: "Kansas City, KS",
  },
  {
    // Jennifer Langer, 2026-08-07, coming back on the 6-month plan after
    // cancelling in June. Leading "Otherwise" trimmed.
    quote: "I’m just happy to be able to get this little monthly treat again. Thanks for being so inspiring and kind",
    name: "Jennifer L.",
    location: "Visalia, CA",
  },
  {
    // Angela Tilley, 2026-07-14, reply at renewal. Leading "Thank you for the
    // discount!" trimmed so it does not read as discount-bought.
    quote: "Looking forward to automatic renewal and another round of happy mail! It's the little things.",
    name: "Angela T.",
    location: "Seaford, VA",
  },
  {
    // Patricia Houston, 2026-09-20, pausing to switch to the 6-month plan.
    quote: "Thanks for making such amazing Happy Mail!!",
    name: "Patricia H.",
    location: "Cumming, GA",
  },
]

export const HM_FAQ_ITEMS = [
  {
    // [t658] 6-month copy correction (2026-05-29). Was WRONG: said "one-time payment / no recurring charges / non-refundable."
    // Truth (credentials.md "6-month product POLICY" + cutover-week-ops R9): 6-month RECURS ($72 every 6 mo, auto-renews
    // indefinitely, Recharge 22062815 expire_after=null); it's a commitment — cancel stops the NEXT renewal, does not exit/
    // refund the current term; service failures honored normally.
    // ⚠️ Cancel-scope sentence is the one for Amy's eye. Final wording = JC+Amy. Do not mark t658 done.
    // `lead` = big/bold discount emphasis (JC+Amy 2026-05-29).
    q: "What's the difference between Monthly and 6-Month?",
    lead: "Save $6 with 6 Months",
    a: `Monthly ($${HM_PRICE_MONTHLY}/mo) renews automatically each month — cancel anytime and billing stops. 6-Month ($${HM_PRICE_6MONTH}) is a six-month commitment billed once up front, then auto-renews every 6 months. You can cancel before a renewal to stop the next term; the current six-month term isn't cancelled or refunded partway through. Both get the same monthly package, and if something's ever wrong with an order, we'll always make it right.`,
  },
  {
    q: "When does it ship?",
    a: "Around the 15th of each month. You'll get it like a letter from a friend — USPS first-class, no tracking number, usually arrives within a week.",
  },
  {
    // [t1428, 2026-09-09] Gap 2 of the 8/31 ticket-log read (faq-gaps-from-tickets-2026-08-31.md):
    // four tickets that were not about cancelling asked where to log in (Adams 6/30, Sanders
    // 6/30, Reese 6/19, Wallace 8/31), and the only signposted route to the subscriber account
    // was inside "How do I cancel?". Two hard-won lines: login codes go to the email the
    // subscription is under; the subscriber account is separate from the shop account.
    // Copy JC-approved 9/9 at the console queue ("you fix this, i'm ok"); Amy edits in place.
    q: "Where do I manage my subscription?",
    a: "Your subscription lives in its own subscriber account, which is separate from the shop account you use to place orders. Use the link below, enter the email your subscription is under, and we'll send you a login code, no password needed. Inside you'll find your next envelope, your billing date, your order history, and the place to update your shipping address or your card. If the code doesn't arrive, it's almost always because the subscription is under a different email than the one you typed. Email help@amytangerine.com and we'll point you to the right one.",
    link: { href: HM_PORTAL_LOGIN_URL, label: "Manage your subscription →" },
  },
  {
    // [t1428, 2026-09-09] Gap 1 of the same read: no address-change question existed on the site
    // at all (Stevens 8/17 edited the shop address and the envelope still went to the old one).
    // A week before the 15th matches the mail-run cutoff the operation honors.
    q: "How do I change my shipping address?",
    // [t1277, 2026-09-20] link now points at the step-by-step walkthrough page (which
    // carries the portal sign-in link itself) instead of straight at the portal.
    a: "Two ways. Email help@amytangerine.com with your new address, or change it yourself in your subscriber account: sign in, open your subscription, and edit the shipping address there. The walkthrough below shows every step with screenshots. Either way, get it to us at least a week before the 15th so it makes that month's mail run. One thing worth knowing: changing the address on your shop account or with the post office doesn't move your subscription. Your subscription keeps its own address, and that's the one your envelope is printed from.",
    link: { href: "/happy-mail/update-address", label: "How to change your address, step by step →" },
  },
  {
    q: "Which month will my first envelope be?",
    a: FIRST_ENVELOPE_ANSWER,
  },
  {
    // [t1428, 2026-09-09] Gap 3 of the 8/31 read: nothing said when you get billed. Billing
    // recurs on the original order date (Recharge); the skip/cancel item below already relies
    // on that fact without stating it anywhere a subscriber would look first.
    q: "When am I billed?",
    a: "On the date you first subscribed, and then on that date going forward: every month if you're Monthly, every six months if you're on 6-Month. Your exact next date is in your subscriber account. If you'd rather be billed on a different day of the month, email help@amytangerine.com and we'll move it.",
  },
  {
    q: "Are the contents available in your shop?",
    a: "Nope. Happy Mail goodies are subscriber-exclusive. That's part of the deal.",
  },
  {
    q: "Can I send it as a gift?",
    a: "Visit our gift page for six-month gifts and current availability. Please don't buy a gift as another subscription on your account. Your recipient receives an email and redeems with their own email and shipping address. Use your own details at checkout; their gift stays separate from your subscription. If they live outside the US or already get Happy Mail, email help@amytangerine.com before you buy.",
    link: { href: "/gift", label: "Give six months of Happy Mail" },
  },
  {
    // [t658 addendum] Cancel copy aligned to policy (2026-05-29).
    // 2026-08-25: added the actual link + the in-portal steps. The old answer said only
    // "manage your subscription in your subscriber account", which is where it lives but not
    // how to get there, and two customers ten days apart wrote in saying they could not find
    // it (Gibbons 8/15 "I see no where to cancel"; Garcia 8/25 "I'm not seeing an option on
    // the website"). The button is real but sits four steps deep, below Save changes on the
    // subscription detail page, and cannot be deep-linked. Policy sentences below are
    // unchanged t658 wording. Account-email line pre-empts the recurring
    // email-identity-mismatch snag (login codes go to the ACCOUNT email, not the sender's).
    q: "How do I cancel?",
    a: "Two ways. Email help@amytangerine.com and we'll take care of it for you, or do it yourself using the link below: enter the email your subscription is under and we'll send you a login code, then choose Subscriptions, tap your subscription, and scroll down to “Cancel subscription.” Monthly subscribers can cancel whenever — billing just stops going forward. For 6-Month, cancelling stops your next 6-month renewal; the current six-month term runs to the end. (See “Can I skip or cancel a month?” below for the timing on your final envelope.)",
    link: { href: HM_PORTAL_LOGIN_URL, label: "Manage or cancel your subscription →" },
  },
  {
    // [t658 addendum] NO SKIP (R11) + cancel timing (R15).
    // [t801, 2026-07-20] Cutoff aligned to the 15th (LATE_CUTOFF in zz_System/Scripts/lib/hm_funds_month.py).
    // Was "before the 5th", which contradicted the first-envelope promise directly above. One cutoff, one date.
    q: "Can I skip or cancel a month?",
    a: "We don't offer skipping individual months — every subscriber gets each month's envelope while they're subscribed. You can cancel any time, though. Here's the timing: if you cancel before your monthly billing date (which recurs on your original order date) and before the 15th, when we get each month's envelopes ready, your cancellation applies to the current month and you're out cleanly with no final charge. Otherwise, this month's envelope still ships — it's your last — and your cancellation takes effect the following month.",
  },
  {
    q: "What if my mail doesn't arrive?",
    a: "If you haven't received your envelope by the 25th, email help@amytangerine.com and we'll sort it out.",
  },
  {
    q: "Do you ship internationally?",
    // Updated 2026-05-30: points at the new /happy-mail-international landing (not the
    // PDP that 404s for US readers). Intl buyers subscribe there; US gifters email help@.
    // [t1076/d051] Shop-orders sentence added 2026-08-12 via the t658 process:
    // staged as a veto line in fall-2026-plan-for-amy.md, Amy blessed 8/12.
    a: `Yes. If you live in Australia, Austria, Belgium, Canada, Denmark, Finland, France, Hong Kong, Ireland, Israel, Japan, Mexico, the Netherlands, New Zealand, Norway, Singapore, Sweden, Switzerland, or the UK, you can subscribe to International Happy Mail at $16/mo USD (shown in your local currency at checkout where we can). The price reflects international postage. If you're in the US and want to send Happy Mail to someone abroad, email help@amytangerine.com and we'll arrange an international gift. Shop orders (everything besides Happy Mail) ship to Canada, the UK, and Australia at actual USPS rates by weight, shown at checkout before you pay.`,
    link: { href: "/happy-mail-international", label: "International Happy Mail →" },
  },
]

// ── International Happy Mail (IHM) ─────────────────────────────────────────────
// IHM is a SEPARATE Shopify product (handle happy-mail-international): monthly ($16 USD)
// plus the 6-month tier below, both shown in local currency via Shopify Markets, on the
// page as well as at checkout (lib/display-price.ts ihmPricing, 2026-12-05).
// Scoped to the international markets only; a US visitor can VIEW this page
// but cannot purchase (the cart drops the intl variant), so the page cross-links US
// readers to /happy-mail. See Website Redesign/ihm-gift-intl-options-2026-05-30.md.

export const IHM_VARIANT_GID =
  process.env.NEXT_PUBLIC_HM_INTL_VARIANT_GID ?? "gid://shopify/ProductVariant/52063112659264"
export const IHM_SELLING_PLAN =
  process.env.NEXT_PUBLIC_HM_INTL_SELLING_PLAN_ID ?? "gid://shopify/SellingPlan/693645214016"

// $16 USD base; Shopify Markets presents local currency at checkout (CA$23 / AU$23 / £13).
export const IHM_PRICE_USD = 16

// Display list of IHM countries for copy, alphabetical (t2196, 2026-11-19). Keep in step
// with IHM_COUNTRIES in lib/geo.ts (that one is server-only; this one is safe in client code).
export const IHM_COUNTRY_LIST =
  "Australia, Austria, Belgium, Canada, Denmark, Finland, France, Hong Kong, Ireland, Israel, Japan, Mexico, the Netherlands, New Zealand, Norway, Singapore, Sweden, Switzerland, and the UK"

// ── IHM 6-Month tier (BUILT + LIVE 2026-06-01) ────────────────────────────────────
// $90 6-month ("Save $6" vs $16 x 6 = $96), mirroring US "$6 off" shape.
// Future step (window close): $18/mo + $100 (or $99). See
// Website Redesign/ihm-6month-tier-policy-change-2026-05-30.md.
//
// BUILT 2026-06-01, OVERCHARGE-FIXED + RE-ENABLED 2026-06-16: variant 52075528356160 priced at
// $15/delivery (NOT the $90 total -- prepaid Variant-Level multiplies x6), Recharge plan 22473180
// re-enabled -> fresh selling plan 693671100736 with correct $90 policy. SPG on intl delivery
// profile 137513632064. Verified live via Storefront @inContext: CA$132 / AU$132 / GBP72, all
// availableForSale, US correctly null. Real-customer free shipping confirmed. The page renders the
// two-tier (Monthly + 6-Month) layout.
export const IHM_VARIANT_6MONTH_GID =
  process.env.NEXT_PUBLIC_HM_INTL_VARIANT_6MONTH_GID ?? "gid://shopify/ProductVariant/52075528356160"
export const IHM_SELLING_PLAN_6MONTH =
  process.env.NEXT_PUBLIC_HM_INTL_SELLING_PLAN_6MONTH_ID ?? "gid://shopify/SellingPlan/693671100736"
export const IHM_PRICE_6MONTH_USD = 90

// True only when BOTH the 6-month variant and selling plan ids are real (non-empty).
// Gates the live subscribe path AND the card render (the 6-month card + its Subscribe
// button live inside `{IHM_6MONTH_READY && ...}` in happy-mail-international-client.tsx).
//
// RE-ENABLED 2026-06-16 (t702 RESOLVED): the CAD$759 overcharge is fixed. Root cause was the
// prepaid Variant-Level model multiplying the variant price x6; the variant was priced at the
// 6-month TOTAL ($90) instead of per-delivery, so it charged $90 x6 = $540 -> CA$759. Fix:
// repriced variant 52075528356160 to $15/delivery; Recharge re-enable generated a fresh plan
// (693671100736) whose pricing policy now correctly computes $15 x6 = $90 USD. Verified live
// across markets: CA$132 / AU$132 / GBP72 (~6x monthly with the prepaid discount; exact CA$127
// is unreachable -- Shopify market price-rounding quantizes the per-delivery price then x6's it).
// NOTE: selling plan GID updated above (the old 693648687424 died on disable; 693671100736 is live).
export const IHM_6MONTH_READY =
  IHM_VARIANT_6MONTH_GID.length > 0 && IHM_SELLING_PLAN_6MONTH.length > 0

// Box contents + testimonials are identical to US HM (same physical envelope).
// NOTE: the eight testimonials are all US subscribers, shown with US cities. That
// is honest (same envelope, real people). The pool's one international quote
// (Maria A., Greenwith SA, 2026-10-13) is about a late envelope arriving, too thin
// to swap in yet; it is in the vault registry.
export const IHM_BOX_CONTENTS = HM_BOX_CONTENTS
export const IHM_TESTIMONIALS = HM_TESTIMONIALS

export const IHM_FAQ_ITEMS = [
  {
    q: "Where do you ship, and how much is it?",
    a: `International Happy Mail goes to Australia, Austria, Belgium, Canada, Denmark, Finland, France, Hong Kong, Ireland, Israel, Japan, Mexico, the Netherlands, New Zealand, Norway, Singapore, Sweden, Switzerland, and the UK. It's $${IHM_PRICE_USD}/mo USD, and most countries see it in their own currency on this page and at checkout. International postage is already included — there's no separate shipping charge. This is our "first in your market" pricing: subscribe now and lock in $${IHM_PRICE_USD}/mo for as long as you stay subscribed.`,
  },
  {
    q: "How is this different from US Happy Mail?",
    // Honest framing: same envelope, the price difference is postage only.
    a: "Same envelope, same surprises — the only difference is the price covers international postage instead of US postage. You'll get the exact same monthly sticker sheet, die cuts, and note from Amy that US subscribers get.",
  },
  {
    q: "Is there a 6-month option?",
    // 6-month intl tier LIVE 2026-06-01. $90 = "save $6" vs $16 x 6 = $96 in USD.
    // Currency-neutral here; the page swaps in the visitor's own figures through
    // ihmFaqWithPricing below (2026-12-05), so this never names a USD price next to
    // a localized card.
    a: "Yes! The 6-Month plan is six months billed once up front, at the price shown above in your currency, and it costs less than paying month by month. Postage is included, and it auto-renews so you don't have to think about it. Same envelope every month either way.",
  },
  {
    q: "When does it ship?",
    a: "Around the 15th of each month. It travels as a stamped international letter, so there's no tracking. It usually arrives within four weeks, and some countries take longer.",
  },
  {
    q: "Which month will my first envelope be?",
    a: FIRST_ENVELOPE_ANSWER,
  },
  {
    q: "Are the contents available in your shop?",
    a: "Nope. Happy Mail goodies are subscriber-exclusive. That's part of the deal.",
  },
  {
    q: "Can I send it as a gift?",
    // The native $72 gift is US-only. Retire the old second-plan-on-giver advice
    // internationally too; support must arrange a separate recipient account.
    a: "For a gift to any country we ship to, email help@amytangerine.com before ordering so we can arrange it under your recipient's own email and address. The $72 six-month gift on our gift page is for US delivery.",
    link: { href: "/gift", label: "About Happy Mail gifts" },
  },
  {
    q: "How do I cancel?",
    a: "Manage your subscription any time in your subscriber account, or email help@amytangerine.com and we'll take care of it. Cancel whenever — billing just stops going forward.",
  },
  {
    q: "What if my mail doesn't arrive?",
    // Wider window than US (intl transit is slower).
    a: "International mail can take longer. If you haven't received your envelope within six weeks of the ship date, email help@amytangerine.com and we'll sort it out.",
  },
  {
    q: "Are there any customs fees?",
    // Honest: low-value letter mail is below de-minimis in CA/AU/GB, but say it plainly.
    a: "Happy Mail travels as a small, low-value letter. Some countries' posts charge import tax or a handling fee on mail from abroad; that charge is set by your post, not by us. If one ever comes up, write to help@amytangerine.com and we'll help.",
  },
  {
    q: "Want US Happy Mail instead?",
    a: "If you're in the United States, head to our US Happy Mail page for $13/mo (or $72 for six months).",
    link: { href: "/happy-mail", label: "US Happy Mail →" },
  },
]

// ---------------------------------------------------------------------------
// October 2026 cap (JC + Amy 2026-10-05; waitlist version JC 2026-10-06; t1702).
// October's envelope carries a mini print and only 444 exist, so October closes at
// 430 and a waitlist replaces the buy buttons until the reopen. Runbook in the
// vault: Happy Mail/october-cap-runbook-2026-10-05.md.
//
// ONE SWITCH: HM_CLOSED_MONTH. null = open (normal site). "2026-10" = closed for
// that month through the day before HM_REOPEN_DAY, Pacific time. On the reopen
// day the switch goes inert on its own: no deploy needed. Set it back to null
// before the next month as cleanup.
//
// Pacific everywhere (server routes and the browser alike) so the page and the
// checkout backstops agree. Client components must call hmIsClosed() only after
// mount (see components/hm-closed.tsx) or the server and browser render differ.
// ---------------------------------------------------------------------------
export const HM_CLOSED_MONTH: string | null = null
export const HM_REOPEN_DAY = 16 // closed through the 15th; the 16th already promises next month
// Klaviyo list "Happy Mail waitlist: October 2026". List ids are not secret.
export const HM_WAITLIST_LIST_ID = ""
export const HM_WAITLIST_SOURCE = "hm-waitlist-oct-2026"

export function hmPacificYmd(now: Date = new Date()): { ym: string; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  return { ym: `${get("year")}-${get("month")}`, day: Number(get("day")) }
}

export function hmIsClosed(now: Date = new Date()): boolean {
  if (!HM_CLOSED_MONTH) return false
  const { ym, day } = hmPacificYmd(now)
  return ym === HM_CLOSED_MONTH && day < HM_REOPEN_DAY
}

// Copy shown while closed. Amy ok'd the waitlist wording 2026-10-06.
export const HM_CLOSED_HEADLINE = "October's envelopes are all spoken for."
export const HM_CLOSED_BODY =
  "Leave your email and we'll tell you the moment Happy Mail opens again on October 16. Your first envelope will be November's."
export const HM_CLOSED_FAQ_ANSWER =
  "October is full: every October envelope is spoken for. Happy Mail opens again on October 16, and anyone who subscribes then gets November's envelope first. Leave your email above and we'll tell you the moment it reopens."

// The IHM "Is there a 6-month option?" answer with the visitor's own figures filled in
// (2026-12-05, after J.A. Menzies read a USD "$90 / $6 off" next to an AU$25 monthly price
// as a $60 saving). `sixMonth` and `saving` are already-formatted labels in the currency
// the cards show ("AU$144", "AU$6"); a null saving drops the "off" clause rather than
// claiming one. Render-time only: IHM_FAQ_ITEMS itself stays currency-neutral.
export function ihmFaqWithPricing<T extends { q: string; a: string }>(
  items: T[],
  p: { sixMonth: string; saving: string | null },
): T[] {
  const offClause = p.saving ? ` — that's ${p.saving} off versus paying monthly for six months` : ""
  return items.map((it) =>
    it.q === "Is there a 6-month option?"
      ? {
          ...it,
          a: `Yes! The 6-Month plan is ${p.sixMonth}${offClause}. You're billed once every six months, postage included, and it auto-renews so you don't have to think about it. Same envelope every month either way.`,
        }
      : it,
  )
}

// Swap the first-envelope FAQ answer while closed. The FAQ_ITEMS arrays above are
// t658-locked policy copy; this leaves them untouched and only changes the render.
export function hmFaqForState<T extends { q: string; a: string }>(items: T[], closed: boolean): T[] {
  if (!closed) return items
  return items.map((it) =>
    it.q === "Which month will my first envelope be?" ? { ...it, a: HM_CLOSED_FAQ_ANSWER } : it,
  )
}

// Variants that count against the October cap: every HM / IHM subscription variant
// the site can put in a cart. /api/checkout/cart refuses these while closed.
export function hmCapVariantGids(): Set<string> {
  return new Set([HM_VARIANT_MONTHLY_GID, HM_VARIANT_6MONTH_GID, IHM_VARIANT_GID, IHM_VARIANT_6MONTH_GID])
}
