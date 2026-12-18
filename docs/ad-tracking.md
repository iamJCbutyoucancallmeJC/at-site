# Ad conversion tracking (Meta + Pinterest)

Shipped dark: nothing loads and nothing sends until the env vars below exist in Vercel.
With all of them unset the site renders no `fbq` / `pintrk` code and the webhook skips the ad send
(its ack says `"ads": "ad-env-missing"`).

## Env vars

| Var | Where | Gates |
| --- | --- | --- |
| `NEXT_PUBLIC_META_PIXEL_ID` | client (build-time) | Meta Pixel snippet + browser events. Digits only. |
| `NEXT_PUBLIC_PINTEREST_TAG_ID` | client (build-time) | Pinterest tag snippet + browser events. Digits only. |
| `META_PIXEL_ID` | server | Meta Conversions API Purchase (needs the token too). Same id as the public one. |
| `META_CAPI_TOKEN` | server | Meta CAPI access token (Events Manager > Settings > Conversions API). |
| `META_TEST_EVENT_CODE` | server, optional | Sends CAPI events as test events (Events Manager > Test events). Remove after testing. |
| `PINTEREST_AD_ACCOUNT_ID` | server | Pinterest Conversions API Purchase (needs the token too). |
| `PINTEREST_CAPI_TOKEN` | server | Pinterest conversion access token (Ads Manager > Conversions). |
| `PINTEREST_CAPI_TEST` | server, optional | `1` sends with `?test=true` (validated, not counted). Remove after testing. |

`NEXT_PUBLIC_*` values are baked in at build, so a change needs a redeploy.

## Which event fires where

| Event | Meta | Pinterest | Fires from |
| --- | --- | --- | --- |
| Page view | `PageView` | `page` | Snippets in `app/layout.tsx` (first load); `components/ad-page-views.tsx` (each client-side navigation). Meta's own history tracking is off so it never doubles. |
| Gift landing | `ViewContent` (`content_name: gift`, value 72) | `pagevisit` | `components/ad-view-content.tsx`, mounted on `app/gift/page.tsx`. |
| Add to cart | `AddToCart` | `addtocart` | `context/cart.tsx` `addItem`, next to GA4 `add_to_cart` (the single add path). |
| Checkout handoff | `InitiateCheckout` | `custom` | Every redirect to Shopify's hosted checkout (the seven in the next table). Pinterest's `checkout` IS its purchase conversion, so the handoff goes as `custom`. |
| Purchase | `Purchase` (CAPI) | `checkout` (CAPI) | Server only: `app/api/webhooks/orders-create/route.ts` -> `lib/ad-conversions.ts`. Checkout runs on Shopify's hosted checkout, where site code never runs. |

### Checkout handoffs

Every place the site sends a buyer to Shopify's hosted checkout (checked against main on 2026-12-18).
Each one fires `InitiateCheckout` before its POST and sends `adClickIds`; its route stamps them as
cart attributes next to the ones it already stamps. `createCart` / `createGiftCart` add the M0
arrival attributes (`_at_first`, `_at_first_landing`, ..., `lib/arrival.ts`) on every cart.

| Handoff (caller) | Route | `InitiateCheckout` carries | Cart attributes |
| --- | --- | --- | --- |
| Cart drawer Checkout, `components/cart-drawer.tsx` (next to GA4 `begin_checkout`) | `/api/checkout/cart` | cart value + items | `_ga_client_id`, ad ids, arrival. A second tap reuses the first tap's cart (`replaceCartLines`), which keeps the attributes that tap stamped. |
| Gift form, `app/gift/gift-form.tsx` | `/api/checkout/gift` | 72, `gift` | ad ids, arrival (cart level); the gift details stay line properties |
| `/keep`, `app/keep/page.tsx` | `/api/checkout/keep` | 66, `happy-mail-keep` | `_ga_client_id`, `_event_source`, ad ids, arrival |
| `/back`, `app/back/page.tsx` | `/api/checkout/back` | 13, `happy-mail-back` | `_ga_client_id`, `_event_source`, ad ids, arrival |
| `/happy-mail/yt`, `app/happy-mail/yt/yt-client.tsx` | `/api/checkout/yt` | 9, `happy-mail-yt` | `_ga_client_id`, `_event_source`, ad ids, arrival |
| Event booth, `components/events/booth-offer.tsx` (`/events/[slug]/booth`) | `/api/checkout/event` | event price, `happy-mail-event-<slug>` | `_ga_client_id`, `_event_source`, ad ids, arrival |
| Class Join, `components/class/join-class-button.tsx` (`/glimmers`) | `/api/checkout/class` | `class-<slug>` (no value) | `Class`, ad ids, arrival |

Not handoffs, so no `InitiateCheckout`: `/api/checkout/paid` (the cart provider asks on each visit
which earlier checkouts became orders; nothing redirects), `/api/checkout/paperworld` (no page calls
it; the fixed-alias check for the current Paper World stop), `/api/checkout/junklub` (retired, 410).
A new handoff gets the same two lines: `trackAdEvent("InitiateCheckout", ...)` and
`adClickIds: readAdClickIds()` in the client, `...adClickAttributes(adClickIds)` in its route.

Browser helpers live in `lib/analytics.ts` (`trackAdEvent`, `readAdClickIds`). Every event carries an
`event_id` (browser: a fresh UUID; Purchase: the Shopify order id), so a webhook retry, or any other
sender using the same id, dedupes.

**Click ids.** Each checkout handoff sends the `_fbp`, `_fbc` and `_epik` cookies; the checkout route
stamps them as hidden cart attributes (`adClickAttributes`), Shopify copies them onto the order's
`note_attributes`, and the webhook passes them as Meta `fbp`/`fbc` and Pinterest `click_id`. The
Purchase also carries SHA-256 hashed email, phone (digits with country code), name, city, state, zip,
country and Shopify customer id, plus the buyer's IP and user agent from the order.

## Exclusions (Purchase is never sent for)

Decided by `adPurchaseSkipReason` in `lib/ad-conversions.ts`; the webhook ack shows the reason under `ads`.

- `test-order`: Shopify test orders.
- `zero-dollar-order`: total of $0 (Recharge prepaid cycles, prepaid re-ups, freebies). Same root as the
  GA4 skip in commit e7bd222.
- `recharge-renewal`: tag `Subscription Recurring Order`, or a Recharge-owned source
  (`subscription_contract*`, app `294517`). A `Subscription First Order` from a site checkout DOES count.
- `wholesale-order`: tagged `Faire` or `wholesale`.
- `pos-order`, `draft-order`.
- `not-a-site-checkout`: anything not from the site's checkout (source `web` or the headless app id).

The send runs in `after()` with a 5 second timeout per platform. A failed or slow ad API is logged
(`[ad-conversions] ...`) and never delays or fails the webhook ack.

## Go-live

1. Get the ids and tokens from Amy's Meta Business and Pinterest Ads accounts.
2. Vercel > at-site > Settings > Environment Variables, **Production**: set the six vars above, plus
   `META_TEST_EVENT_CODE` and `PINTEREST_CAPI_TEST=1` for the first test.
3. Redeploy production so the public ids are baked into the build. (The code reaches main by merging
   `preview/ad-tracking`; until it has, merge it first.)
4. Verify the browser side:
   - Meta Events Manager > Test events: open the site, see `PageView`; open /gift, see `ViewContent`;
     add to cart, see `AddToCart`; open checkout, see `InitiateCheckout`.
   - Pinterest Tag Helper (Chrome extension): same steps, see `page`, `pagevisit`, `addtocart`, `custom`.
5. Verify the server side: place one Shopify test order through the site (Bogus gateway). Its webhook
   ack must say `"ads": "test-order"`, which proves the exclusion. Then remove `META_TEST_EVENT_CODE`
   and `PINTEREST_CAPI_TEST`, redeploy, and confirm one real paid Purchase: it appears in Meta Events
   Manager (Purchase, source Server, deduped by order id) and in Pinterest's Conversions overview, and
   the Vercel log shows `[orders-create] ad purchase <id> { meta: 'sent', pinterest: 'sent' }`.
6. Before turning on Shopify's own Facebook & Instagram or Pinterest sales-channel pixels, check they do
   not report Purchase to the same pixel: they use their own event ids, so both would count.
