// lib/analytics.ts
// Thin wrapper that fires to both Vercel Analytics and GA4.
// Import and call from any component or page.

export type AnalyticsEvent =
  | 'hero_cta_click'
  | 'category_click'
  | 'product_click'
  | 'product_view'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'newsletter_signup'
  | 'waitlist_signup'
  | 'back_in_stock_signup'
  | 'event_cta_click'
  | 'affiliate_click'
  | 'section_link_click'
  | 'hm_page_view'
  | 'hm_plan_select'
  | 'hm_subscribe_click'
  | 'scroll_depth'
  | 'time_on_page'
  | 'nav_click'
  | 'footer_click'
  | 'external_link'
  | 'affiliate_click'
  | 'variant_engagement'
  | 'purchase_complete'
  // t2325: the drawer took out lines an order had already paid for (context/cart).
  | 'cart_paid_lines_removed'
  | 'thank_you_cta_click'
  | 'not_found_view'
  | 'error_view'
  // Photo booth (/photobooth, t897). The standalone subdomain had zero
  // measurement; these are the two moments worth counting.
  | 'photobooth_session_start'
  | 'photobooth_strip_save'
  // Sign maker (/signs, t1378): a phrase rendered on the board, and the PNG saved.
  | 'signs_render'
  | 'signs_save'
  // Class follow-up pages (/class/*, t1246): did the class open + save the photos?
  | 'class_photo_open'
  | 'class_photo_save'
  // Klaviyo-native popup (t1092): the site's own newsletter_signup fires on
  // submit via components/klaviyo-forms-bridge.tsx; these two frame it.
  | 'popup_open'
  | 'popup_close'
  // Event kit (t1101): the booth capture form on /events/<slug>/booth.
  | 'event_booth_signup'
  // Class sales page (t1102): the Join button on /glimmers and later classes.
  | 'class_join_click'

// GA4 standard ecommerce item (items[] on add_to_cart / begin_checkout / purchase).
export type GA4Item = {
  item_id: string
  item_name: string
  price: number
  quantity: number
  item_variant?: string
}

// Scalar params plus the optional GA4 ecommerce items[] array.
type EventData = Record<string, string | number | boolean | GA4Item[]>

export function trackEvent(name: AnalyticsEvent, data?: EventData) {
  // Vercel Analytics custom events
  try {
    if (typeof window !== 'undefined' && (window as any).va) {
      (window as any).va('event', { name, ...data })
    }
  } catch {}

  // GA4 via gtag
  try {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', name, data)
    }
  } catch {}

  // Dev logging
  if (process.env.NODE_ENV === 'development') {
    console.log(`[analytics] ${name}`, data)
  }
}
