import { blogLegacyRedirects } from "./lib/blog-redirects.mjs"
import { blogCurationRedirects } from "./lib/blog-curation-redirects.mjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // Class printables are read from disk by app/classes/[slug]/files (t1102);
  // they live outside /public on purpose, so trace them into the function.
  outputFileTracingIncludes: {
    "/classes/[slug]/files/[file]": ["./content/classes/**/*"],
    // The shop-refresh countdown image draws in Epilogue (t2113).
    "/api/countdown": ["./assets/fonts/**/*"],
  },
  async redirects() {
    return [
      // Houston conference cohort closed 2026-06-16 (t659): finite 6-month, 11 subs ride to
      // Oct expiry, no more conference sales. The /houston landing page + the /hm QR shortcut
      // now redirect to the main Happy Mail page so any stray bookmark/QR handout lands sensibly.
      // (Page source kept in git for a future conference; flip these back to revive it.)
      { source: "/houston", destination: "/happy-mail", permanent: false },
      { source: "/hm", destination: "/happy-mail", permanent: false },
      // Short path for Junklub event QR code handouts
      { source: "/jl", destination: "/junklub", permanent: false },
      // Craft A Life You Love is out of print (d076, resolved 2026-09-22: Amy is pursuing
      // the rights to self-publish; interim = point at the $9.99 Kindle/Audible edition).
      // /amys-book is the old Squarespace address, still indexed and bookmarked; 404 since launch (t1451).
      { source: "/amys-book", destination: "https://www.amazon.com/dp/B078W7LJ13?tag=atwbsite-20", permanent: false },

      // ---- Squarespace -> Next.js launch redirect map (2026-06-26, t421-class) ----
      // The pre-launch PRD (sections 6/8) called for a 301 map from the old SQS URL
      // structure to the new stack; it shipped incomplete. The t732 weekly digest then
      // surfaced 287 not_found_view events in 7 days (GA4 property 532481266) almost
      // entirely on un-redirected old SQS paths -- Google's still-indexed URLs and live
      // bookmarks 404ing. These are permanent (301): the old structure is gone for good,
      // and 301 lets search engines transfer ranking to the new canonical pages.
      // No new-site equivalent exists for blog/podcast/workshops content, so those route
      // to the nearest live surface (home or /shop) rather than a dead end.

      // Old SQS product URLs used /shop/p/<handle>; the new stack uses /shop/<handle>.
      // happy-mail has no PDP -- the app-level redirect in app/shop/[slug]/page.tsx sends
      // /shop/happy-mail -> /happy-mail, so routing /shop/p/happy-mail -> /shop/happy-mail
      // chains correctly. Retired/sold-out handles land on the styled 404 (which links to
      // /shop), which is the right outcome for a discontinued product.
      { source: "/shop/p/:handle", destination: "/shop/:handle", permanent: true },
      // SQS digital-prints listing -> the printables category (the category filter
      // didn't exist when this rule shipped Jun 26; it does now).
      { source: "/shop/digital-prints", destination: "/shop?category=printables", permanent: true },

      // Short links for Amy to say and paste (JC 12/27, the January 2027 printables video).
      // Temporary (307) so /printables can become its own page later. The two channel
      // links carry the campaign so GA4 and the order attribution can tell them apart.
      { source: "/printables", destination: "/shop?category=printables", permanent: false },
      { source: "/printables/yt", destination: "/shop?category=printables&utm_source=youtube&utm_medium=video&utm_campaign=printables-2027-01", permanent: false },
      { source: "/printables/ig", destination: "/shop?category=printables&utm_source=instagram&utm_medium=social&utm_campaign=printables-2027-01", permanent: false },

      // Old SQS about page slug.
      { source: "/aboutamy", destination: "/about", permanent: true },
      // SQS default /pages/<slug> namespace -- only contact has a live equivalent.
      { source: "/pages/contact", destination: "/contact", permanent: true },

      // ---- Blog reinstated (t812, 2026-06-26) ----
      // The blog is back as MDX-in-repo on this stack (blog-reinstate-prd-2026-06-20.md,
      // Decision B: normalize every legacy URL to /blog/[slug] + 301, never 404). This
      // REPLACES the prior "no blog -> redirect /blog/* to /" rules.
      //
      // 1) Exception map FIRST (must precede the general rule): opaque SQS ids,
      //    'html'-suffixed slugs, and slug collisions whose clean slug differs from a
      //    pure date-strip. Auto-generated from the migration -- see lib/blog-redirects.mjs.
      ...blogLegacyRedirects,
      // 1b) Merchandising curation (2026-07-03): the deadest stale-commercial ephemera
      //    (giveaways, expired sales, closed classes) 301 -> /blog so the canonical URL
      //    resolves (never 404) without showing a dead-offer page. Auto-generated from
      //    content/blog/_curation.json -- see scripts/blog-migration/classify-curation.py.
      //    Placed before the generic collapse so a canonical /blog/<slug> hits in one hop.
      ...blogCurationRedirects,
      // 2) General collapse: every dated SQS path /blog/YYYY/MM(/DD)?/<slug> -> /blog/<slug>.
      //    Covers ~1,079 legacy posts in one rule. Clean-slug paths (~216) need no redirect:
      //    the /blog/[slug] route serves them at the canonical URL directly.
      { source: "/blog/:year(20\\d{2})/:month/:day/:slug", destination: "/blog/:slug", permanent: true },
      { source: "/blog/:year(20\\d{2})/:month/:slug", destination: "/blog/:slug", permanent: true },
      // 2b) Blogspot-era flat posts, /blog/<slug>.html, still linked from other sites (aocr.org
      //     sent most of October's). Every one checked exists at /blog/<slug> (2026-11-06, MBR #5).
      { source: "/blog/:slug([^/]+)\\.html", destination: "/blog/:slug", permanent: true },

      // ---- Old links still in the wild (GA4 not_found_view, October 2026; MBR #5) ----
      // Temporary (302) so they can point at a real product again if one comes back.
      // A retired stamp set linked under a YouTube video; nearest live shelf is stamps.
      { source: "/shop/moody2stamp4x6", destination: "/shop?category=stamps", permanent: false },
      // An old class link on Amy's Linktree; classes now live at /classes.
      { source: "/shop/creativejournalsession", destination: "/classes", permanent: false },
      // Retired prints and sticker books.
      { source: "/shop/bring-your-own-sunshine-print", destination: "/shop?category=printables", permanent: false },
      { source: "/shop/feblight", destination: "/shop?category=printables", permanent: false },
      { source: "/shop/hearthealinghappiness-sticker-book", destination: "/shop?category=stickers", permanent: false },
      { source: "/shop/pre-order-sticker-book", destination: "/shop?category=stickers", permanent: false },
      // Old Squarespace paths: the signup page, the book preorder, a Glimmers typo.
      { source: "/subscribe", destination: "/join", permanent: false },
      { source: "/craft-a-life-you-love-preorder", destination: "https://www.amazon.com/dp/B078W7LJ13?tag=atwbsite-20", permanent: false },
      { source: "/flimmers", destination: "/glimmers", permanent: false },
      // 3) Old SQS taxonomy pages: /blog/tag/X stays (we have a tag route); /blog/category/X
      //    maps to the same tag namespace (categories and tags were merged at extraction).
      { source: "/blog/category/:slug", destination: "/blog/tag/:slug", permanent: true },
      // Blogspot-era flat archive paths (pre-SQS), e.g. /2012/04/<slug>.html -> blog home
      // (no clean slug recoverable from these; they predate the captured corpus).
      { source: "/:year(20\\d{2})/:month/:rest*", destination: "/blog", permanent: true },

      // Podcast: no podcast page on the new site.
      { source: "/podcast/:path*", destination: "/", permanent: true },

      // SQS content/marketing pages with no new-site equivalent -> home.
      { source: "/faqs", destination: "/", permanent: true },
      { source: "/workshops", destination: "/", permanent: true },
      { source: "/retreats", destination: "/", permanent: true },
      { source: "/learn-from-amy", destination: "/", permanent: true },
      { source: "/featured-in", destination: "/", permanent: true },
      { source: "/collaborations/:path*", destination: "/", permanent: true },

      // /preview was an SQS staging namespace; /preview/paperworld -> the live page.
      { source: "/preview/paperworld", destination: "/paperworld", permanent: true },

      // Old SQS commerce/order/receipt URLs -- the underlying orders don't exist on the
      // new stack; send to home rather than 404 (order lookups go through Shopify email).
      { source: "/commerce/:path*", destination: "/", permanent: true },
      { source: "/store/receipt", destination: "/", permanent: true },
      { source: "/checkout/subscription-confirmed", destination: "/happy-mail", permanent: true },

      // ---- Residual not_found tail cleanup (2026-06-29, t833) ----
      // The t732 digest confirmed the blog/podcast 404s went to zero once the t812 blog
      // migration + redirect map deployed (Jun 26). The genuine post-deploy tail (~8/day)
      // is retired /shop/<handle> products + two stragglers with real targets:
      //   - Old SQS newsletter slug -> the live signup section on home (#newsletter anchor).
      { source: "/newsletter-sign-up", destination: "/#newsletter", permanent: true },
      //   - SQS /s/* static-asset namespace (e.g. old printable PDFs) -> home.
      { source: "/s/:path*", destination: "/", permanent: true },
      // Retired /shop/<handle> products are NOT redirected: they fall through to the
      // enriched 404 (app/not-found.tsx), which acknowledges the product retired and
      // shows the current lineup -- a better landing than a silent dump to /shop.

      // ---- Printables handle-prefix fix (2026-07-09) ----
      // The Shopify migration imported the printables under `printable-`-prefixed
      // handles, so the old SQS URLs (still indexed by Google + pinned on Pinterest)
      // 404 while the SAME product is live at /shop/printable-<slug>. These are NOT
      // retired products (the t833 rule above), they're live products cut off from
      // their historic URLs. GA4 top not_found paths (trailing 7d) matched 1:1
      // against the live catalog produced these eight. 301 each to its live twin.
      // Retired printables with no live twin stay on the styled 404 per t833.
      { source: "/shop/selflove", destination: "/shop/printable-selflove", permanent: true },
      { source: "/shop/permissionslip", destination: "/shop/printable-permissionslip", permanent: true },
      { source: "/shop/marchprintable", destination: "/shop/printable-marchprintable", permanent: true },
      { source: "/shop/good-thoughts", destination: "/shop/printable-good-thoughts", permanent: true },
      { source: "/shop/trust-yourself-printable", destination: "/shop/printable-trust-yourself-printable", permanent: true },
      { source: "/shop/make-some-magic-printable", destination: "/shop/printable-make-some-magic-printable", permanent: true },
      { source: "/shop/december-map-your-month-making-abundance-possible", destination: "/shop/printable-december-map-your-month-making-abundance-possible", permanent: true },
      { source: "/shop/december-map-your-month-making-abundance-possible-44ydf", destination: "/shop/printable-december-map-your-month-making-abundance-possible-44ydf", permanent: true },
      // Old SQS digital-shop section landing -> the live printables category.
      { source: "/digishop", destination: "/shop?category=printables", permanent: true },

      // ---- Printables handle-prefix fix, round 2 (2026-08-21) ----
      // Same class as the 2026-07-09 block above: live products cut off from their
      // historic SQS URLs by the `printable-` import prefix. Re-ran the match against
      // GA4 not_found_view for the 42d SINCE that deploy (so the earlier fixes are not
      // double-counted) and the live catalog. Covers 88 not_found events in that window.
      //
      // EVERY target below was verified to render by querying the SAME Storefront API
      // the PDP uses (lib/shopify.ts getProductByHandle) -- not the Admin API. That
      // distinction is the whole check: 30 further old handles DO have a `printable-`
      // twin in Shopify, but those twins are DRAFT, and the Storefront API never returns
      // a draft, so redirecting to them would just move the 404. They are listed in
      // at-404-audit-2026-08-21.md and need a publish decision, not a redirect.
      { source: "/shop/groundedandguided", destination: "/shop/printable-groundedandguided", permanent: true },
      { source: "/shop/aprilprintable", destination: "/shop/printable-aprilprintable", permanent: true },
      { source: "/shop/sept23printable", destination: "/shop/printable-sept23printable", permanent: true },
      { source: "/shop/thingstoremember", destination: "/shop/printable-thingstoremember", permanent: true },
      { source: "/shop/november-printable", destination: "/shop/printable-november-printable", permanent: true },
      { source: "/shop/july23printable", destination: "/shop/printable-july23printable", permanent: true },
      { source: "/shop/mayprintable", destination: "/shop/printable-mayprintable", permanent: true },
      { source: "/shop/juneprintable23", destination: "/shop/printable-juneprintable23", permanent: true },
      { source: "/shop/abundanceallaround", destination: "/shop/printable-abundanceallaround", permanent: true },
      { source: "/shop/august23printable", destination: "/shop/printable-august23printable", permanent: true },
      { source: "/shop/december-map-your-month-making-abundance-possible-44ydf-h66m8", destination: "/shop/printable-december-map-your-month-making-abundance-possible-44ydf-h66m8", permanent: true },
      { source: "/shop/discoveraworld", destination: "/shop/printable-discoveraworld", permanent: true },
      { source: "/shop/colorsshine", destination: "/shop/printable-colorsshine", permanent: true },
    ]
  },
  async headers() {
    return [
      {
        // Camera permission for the photo booth (t897). Carried over verbatim from
        // ~/amy-photobooth/vercel.json, which set this on the standalone
        // photobooth.amytangerine.com deployment. Same-origin camera works without
        // it, but keeping it explicit preserves parity with what shipped before and
        // states the intent for anything that embeds the page.
        source: "/photobooth",
        headers: [{ key: "Permissions-Policy", value: "camera=self" }],
      },
    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "images.squarespace-cdn.com",
      },
      {
        protocol: "https",
        hostname: "media.rainpos.com",
      },
      // YouTube thumbnails for the click-to-play recap facade on
      // /events/<slug> pages (components/events/recap-video.tsx).
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
}

export default nextConfig
