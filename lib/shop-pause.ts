// The holiday break (vault t2272, December 2026). Amy's last day to order for
// Christmas delivery is Tuesday, December 15 (her reply to the weekend list, 12/5).
// From the 16th until the reopen day, things that ship from the studio cannot go in
// a cart. Happy Mail (US and international), the Happy Mail gift and the printables
// stay open the whole time.
//
// ONE SWITCH, the same shape as HM_CLOSED_MONTH in lib/happy-mail-content.ts:
// Pacific days, paused from SHOP_PAUSE_FROM through the day before SHOP_PAUSE_UNTIL.
// On the reopen day it goes inert on its own: no deploy needed. Set SHOP_PAUSE_FROM
// back to null afterwards as cleanup. Client components read it only after mount
// (components/shop-pause.tsx), or the server and browser renders differ.
//
// The "shop is closed, Happy Mail is still open" email (vault:
// hm-still-open-2026-12-klaviyo-build.py) says "back in January"; this file holds
// the exact day.

export const SHOP_PAUSE_FROM: string | null = "2026-12-16"
export const SHOP_PAUSE_UNTIL = "2027-01-11" // the reopen day: Amy 12/8 (vault CDQ d106)
export const SHOP_REOPEN_LABEL = "Monday, January 11"
export const SHOP_REOPEN_SHORT = "January 11"
export const SHOP_REOPEN_TINY = "Jan 11"

export function pacificYmd(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

export function shopIsPaused(now: Date = new Date()): boolean {
  if (!SHOP_PAUSE_FROM) return false
  const today = pacificYmd(now)
  return today >= SHOP_PAUSE_FROM && today < SHOP_PAUSE_UNTIL
}

// Copy (drafts for Amy; one home, so a wording change is one edit).
export const PAUSE_EYEBROW = "Holiday break"
export const PAUSE_HEADLINE = "We're taking a break"
// The banner (JC 12/8): it says when we are back, never the day someone missed, and
// what is open goes on buttons, not text links. Button labels match the footer's.
export const PAUSE_BODY = `We'll be back ${SHOP_REOPEN_LABEL}. Need your Amy fix in the meantime? Happy Mail and the printables are open the whole time.`
export const PAUSE_BUTTONS: { label: string; href: string; primary?: boolean }[] = [
  { label: "Join Happy Mail", href: "/happy-mail", primary: true },
  { label: "Give Happy Mail", href: "/gift" },
  { label: "Shop printables", href: "/shop?category=printables" },
]
export const PAUSE_BUY_LINE = `Back in the shop ${SHOP_REOPEN_LABEL}.`
export const PAUSE_BUY_SUBLINE = "Happy Mail and the printables are open over the holidays."
export const PAUSE_CART_LINE = `The shop is on a holiday break, so anything that ships goes out the week of ${SHOP_REOPEN_SHORT}.`
