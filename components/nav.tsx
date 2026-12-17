"use client"

import React, { useEffect, useRef, useState } from "react"
import { classPromoted, getClass } from "@/lib/classes"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X, ShoppingBag, ChevronDown, Heart } from "lucide-react"
import { trackEvent } from "@/lib/analytics"
import { useCart } from "@/context/cart"
import { isChromelessRoute, isQuietRoute, quietHome } from "@/lib/chromeless-routes"

// Nav restructure (2026-07-07, per JC): three top-level items.
//   Fun Stuff (dropdown, room to grow) / Shop (unchanged) / About Amy (dropdown)
// A parent WITHOUT an href is a pure dropdown trigger (Fun Stuff has no landing
// page); a parent WITH an href both links and drops down (Shop -> /shop).
// Analytics: child clicks carry `group` so dropdown items are distinguishable
// from top-level clicks in GA4.

type NavChild = { label: string; href: string; external?: boolean }
type NavItem = { label: string; href?: string; external?: boolean; children?: NavChild[] }

// Teal is the class button in the button family (globals.css --color-teal: "Workshop/class buttons").
// Shown while the class is promoted (lib/classes.ts classPromoted); Glimmers came down 12/8.
const CLASS_PILL = classPromoted(getClass("glimmers")) ? { label: "Glimmers and Gratitude", href: "/glimmers" } : null

const NAV_LINKS: NavItem[] = [
  {
    label: "Fun Stuff",
    // Photobooth moved onto the site as a native route 2026-08-04 (t897): was an
    // external link to photobooth.amytangerine.com, now /photobooth. Internal, so
    // no new-tab hop. The old subdomain 301s here once its Vercel domain moves.
    // Sign Maker (t1378, /signs) is live but UNLISTED: Amy uses it herself and
    // ruled 11/9 to hold a public launch for a New Year incentive. At launch,
    // add { label: "Sign Maker", href: "/signs" } here and drop the noindex in
    // app/signs/layout.tsx.
    children: [{ label: "Photobooth", href: "/photobooth" }],
  },
  {
    label: "Shop",
    href: "/shop",
    children: [
      { label: "Shop My Stuff", href: "/shop" },
      { label: "Shop My Faves", href: "/shop-my-faves" },
    ],
  },
  // The November class (JC 10/29), by its real title, while it is on sale. On desktop it
  // is the teal class pill beside Happy Mail (see CLASS_PILL), so the center row skips it;
  // the pill shows from lg up (at md it pushes Happy Mail off the edge; the shop tile covers
  // tablets). The phone drawer lists it here.
  ...(CLASS_PILL ? [{ label: CLASS_PILL.label, href: CLASS_PILL.href }] : []),
  {
    label: "About Amy",
    href: "/about",
    children: [
      { label: "About", href: "/about" },
      { label: "Journal", href: "/blog" },
      { label: "In Person", href: "/events" },
    ],
  },
]

function DesktopDropdownChild({ child, group, onNavigate }: { child: NavChild; group: string; onNavigate: () => void }) {
  // Design finish Phase 1 (2026-10-28): rows tint to paper on hover inside a
  // white panel (12px radius, shadow-lift), not a fade.
  const className = "block px-5 py-2.5 text-base font-semibold transition-colors hover:bg-[var(--color-paper)]"
  const style = { color: "var(--color-ink)" }
  const onClick = () => {
    onNavigate()
    trackEvent("nav_click", { link_text: child.label, group, mobile_or_desktop: "desktop" })
  }

  return child.external ? (
    <a href={child.href} target="_blank" rel="noopener noreferrer" className={className} style={style} onClick={onClick}>
      {child.label}
    </a>
  ) : (
    <Link href={child.href} className={className} style={style} onClick={onClick}>
      {child.label}
    </Link>
  )
}

export default function Nav() {
  const [mobileOpen, setMobileOpen] = useState(false)
  // Touch devices (iPad lands at md+ so it gets THIS nav, not the mobile one)
  // have no hover, so dropdowns are state-driven there: first tap on a parent
  // opens its dropdown, second tap follows the parent's href. Hover behavior
  // for mouse users is unchanged.
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [touchDevice, setTouchDevice] = useState(false)
  const desktopNavRef = useRef<HTMLElement>(null)
  const { count, openCart } = useCart()
  const pathname = usePathname()

  useEffect(() => {
    setTouchDevice(window.matchMedia("(hover: none)").matches)
  }, [])

  useEffect(() => {
    setOpenDropdown(null)
  }, [pathname])

  useEffect(() => {
    if (!openDropdown) return
    const closeOnOutsideTap = (e: PointerEvent) => {
      if (desktopNavRef.current && !desktopNavRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideTap)
    return () => document.removeEventListener("pointerdown", closeOnOutsideTap)
  }, [openDropdown])

  // Chromeless (isolated event) routes render no global nav. See lib/chromeless-routes.
  if (isChromelessRoute(pathname)) return null

  // Quiet routes (the gated class pages): the logo, which goes back to the class
  // home, and a help address. No dropdowns, no Happy Mail pill, no cart.
  if (isQuietRoute(pathname)) {
    return (
      <nav
        className="flex items-center justify-between h-14 md:h-[72px] px-5 md:px-12 border-b"
        style={{ background: "var(--color-white)", borderColor: "var(--color-border)" }}
      >
        <Link href={quietHome(pathname)} className="shrink-0" aria-label="Class home">
          <Image
            src="/images/amy-tangerine-logo.png"
            alt="Amy Tangerine"
            width={180}
            height={72}
            className="h-8 md:h-12 w-auto object-contain"
            priority
          />
        </Link>
        <a
          href="mailto:help@amytangerine.com"
          className="text-[13px] md:text-sm underline underline-offset-4"
          style={{ color: "var(--color-ink-soft)" }}
        >
          help@amytangerine.com
        </a>
      </nav>
    )
  }

  return (
    <>
      {/* Desktop Nav */}
      <nav
        ref={desktopNavRef}
        className="hidden md:flex items-center h-[72px] px-12 border-b"
        style={{
          background: "var(--color-white)",
          borderColor: "var(--color-border)",
        }}
      >
        <Link href="/" className="shrink-0">
          <Image
            src="/images/amy-tangerine-logo.png"
            alt="Amy Tangerine"
            width={180}
            height={72}
            className="h-12 w-auto object-contain"
            priority
          />
        </Link>

        <div className="flex-1 flex items-center justify-center gap-8">
          {/* Skip only the class pill's own row; with no pill, undefined === undefined would drop Fun Stuff. */}
          {NAV_LINKS.filter((link) => !CLASS_PILL || link.href !== CLASS_PILL.href).map((link) =>
            link.children ? (
              <div key={link.label} className="relative group">
                {link.href ? (
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-base font-semibold transition-colors hover:opacity-80 py-2"
                    style={{ color: "var(--color-ink)" }}
                    aria-haspopup="true"
                    aria-expanded={openDropdown === link.label}
                    onClick={(e) => {
                      // Touch: first tap opens the dropdown instead of navigating
                      // (matches what hover gives mouse users); second tap follows.
                      if (touchDevice && openDropdown !== link.label) {
                        e.preventDefault()
                        setOpenDropdown(link.label)
                        return
                      }
                      setOpenDropdown(null)
                      trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "desktop" })
                    }}
                  >
                    {link.label}
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${openDropdown === link.label ? "rotate-180" : touchDevice ? "" : "group-hover:rotate-180"}`}
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-base font-semibold transition-colors hover:opacity-80 py-2"
                    style={{ color: "var(--color-ink)" }}
                    aria-haspopup="true"
                    aria-expanded={openDropdown === link.label}
                    onClick={() => setOpenDropdown(openDropdown === link.label ? null : link.label)}
                  >
                    {link.label}
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${openDropdown === link.label ? "rotate-180" : touchDevice ? "" : "group-hover:rotate-180"}`}
                    />
                  </button>
                )}
                <div
                  className={`absolute left-1/2 -translate-x-1/2 top-full pt-1 z-50 ${
                    openDropdown === link.label
                      ? "block"
                      : touchDevice
                        ? "hidden"
                        : "hidden group-hover:block group-focus-within:block"
                  }`}
                >
                  <div
                    className="min-w-[200px] rounded-xl border py-2 shadow-lift overflow-hidden"
                    style={{
                      background: "var(--color-white)",
                      borderColor: "var(--color-border)",
                    }}
                  >
                    {link.children.map((child) => (
                      <DesktopDropdownChild
                        key={child.href}
                        child={child}
                        group={link.label}
                        onNavigate={() => setOpenDropdown(null)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-semibold transition-colors hover:opacity-80"
                style={{ color: "var(--color-ink)" }}
                onClick={() => trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "desktop" })}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href!}
                className="text-base font-semibold transition-colors hover:opacity-80"
                style={{ color: "var(--color-ink)" }}
                onClick={() => trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "desktop" })}
              >
                {link.label}
              </Link>
            )
          )}
        </div>

        <div className="shrink-0 flex items-center gap-3 xl:gap-5">
          {CLASS_PILL ? (
            <Link
              href={CLASS_PILL.href}
              className="hidden lg:inline-flex items-center whitespace-nowrap px-4 xl:px-6 py-2 xl:py-2.5 rounded-full text-sm xl:text-base font-bold"
              style={{ background: "var(--color-teal)", color: "var(--color-ink)" }}
              onClick={() => trackEvent("nav_click", { link_text: CLASS_PILL.label, mobile_or_desktop: "desktop" })}
            >
              {CLASS_PILL.label}
            </Link>
          ) : null}
          <Link
            href="/happy-mail"
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 xl:px-6 py-2 xl:py-2.5 rounded-full text-sm xl:text-base font-bold"
            style={{
              background: "var(--color-orange)",
              color: "var(--color-ink)",
              boxShadow: "0 2px 8px rgba(253,137,28,0.3)",
            }}
            onClick={() => trackEvent("nav_click", { link_text: "Happy Mail", mobile_or_desktop: "desktop" })}
          >
            <Heart size={16} fill="currentColor" aria-hidden="true" /> Happy Mail
          </Link>
          <button
            onClick={openCart}
            className="relative w-11 h-11 flex items-center justify-center"
            style={{ color: "var(--color-ink)" }}
            aria-label={`Cart${count > 0 ? ` (${count} items)` : ""}`}
          >
            <ShoppingBag size={22} />
            {count > 0 && (
              <span
                className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[11px] font-bold rounded-full"
                style={{ background: "var(--color-orange)" }}
              >
                {count > 9 ? "9+" : count}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Nav */}
      <nav
        className="md:hidden sticky top-0 z-50 flex items-center justify-between h-14 px-4 border-b"
        style={{
          background: "var(--color-white)",
          borderColor: "var(--color-border)",
        }}
      >
        <button
          className="relative w-11 h-11 flex items-center justify-center"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : `Open menu${count > 0 ? ` (cart: ${count} items)` : ""}`}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          {/* Cart count rides on the menu button now that the cart row lives in the drawer. */}
          {!mobileOpen && count > 0 && (
            <span
              className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[11px] font-bold rounded-full"
              style={{ background: "var(--color-orange)" }}
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>

        <Link href="/" className="absolute left-1/2 -translate-x-1/2">
          <Image
            src="/images/amy-tangerine-logo.png"
            alt="Amy Tangerine"
            width={120}
            height={48}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>

        {/* Happy Mail pill stays visible on phones (design critic 2026-10, F12):
            it is the store's main line and used to live only inside the drawer.
            Compact version of the desktop pill; the drawer keeps the full one.
            The cart button moved into the drawer: menu + centered logo + pill +
            cart did not fit a 390px row without the pill running into the logo.
            Adding to cart still opens the cart drawer on its own (context/cart). */}
        <Link
          href="/happy-mail"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap"
          style={{
            background: "var(--color-orange)",
            color: "var(--color-ink)",
            boxShadow: "0 2px 8px rgba(253,137,28,0.3)",
          }}
          onClick={() => trackEvent("nav_click", { link_text: "Happy Mail", mobile_or_desktop: "mobile" })}
        >
          <span className="text-[12px]">♥</span> Happy Mail
        </Link>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 top-14 z-40"
          style={{ background: "var(--color-white)" }}
        >
          <div className="flex flex-col p-6 gap-2">
            <button
              type="button"
              onClick={() => { setMobileOpen(false); openCart() }}
              className="flex items-center justify-between text-lg font-semibold py-3 border-b"
              style={{ color: "var(--color-ink)", borderColor: "var(--color-border)" }}
              aria-label={`Cart${count > 0 ? ` (${count} items)` : ""}`}
            >
              <span className="inline-flex items-center gap-3">
                <ShoppingBag size={22} />
                Cart
              </span>
              {count > 0 && (
                <span
                  className="min-w-6 h-6 px-1.5 flex items-center justify-center text-[12px] font-bold rounded-full"
                  style={{ background: "var(--color-orange)" }}
                >
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
            <Link
              href="/happy-mail"
              className="inline-flex items-center justify-center gap-2 py-3 mb-3 rounded-full text-base font-bold"
              style={{
                background: "var(--color-orange)",
                color: "var(--color-ink)",
                boxShadow: "0 2px 8px rgba(253,137,28,0.3)",
              }}
              onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: "Happy Mail", mobile_or_desktop: "mobile" }) }}
            >
              <span>♥</span> Happy Mail — $13/mo
            </Link>
            {NAV_LINKS.map((link) =>
              link.children ? (
                <div key={link.label} className="border-b" style={{ borderColor: "var(--color-border)" }}>
                  {link.href ? (
                    <Link
                      href={link.href}
                      className="block text-lg font-semibold py-3"
                      style={{ color: "var(--color-ink)" }}
                      onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "mobile" }) }}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <p className="text-lg font-semibold py-3" style={{ color: "var(--color-ink)" }}>
                      {link.label}
                    </p>
                  )}
                  {link.children.map((child) =>
                    child.external ? (
                      <a
                        key={child.href}
                        href={child.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-base font-semibold py-2.5 pl-4"
                        style={{ color: "var(--color-ink-soft, var(--color-ink))" }}
                        onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: child.label, group: link.label, mobile_or_desktop: "mobile" }) }}
                      >
                        {child.label}
                      </a>
                    ) : (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block text-base font-semibold py-2.5 pl-4"
                        style={{ color: "var(--color-ink-soft, var(--color-ink))" }}
                        onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: child.label, group: link.label, mobile_or_desktop: "mobile" }) }}
                      >
                        {child.label}
                      </Link>
                    )
                  )}
                </div>
              ) : link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-semibold py-3 border-b"
                  style={{
                    color: "var(--color-ink)",
                    borderColor: "var(--color-border)",
                  }}
                  onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "mobile" }) }}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  href={link.href!}
                  className="text-lg font-semibold py-3 border-b"
                  style={{
                    color: "var(--color-ink)",
                    borderColor: "var(--color-border)",
                  }}
                  onClick={() => { setMobileOpen(false); trackEvent("nav_click", { link_text: link.label, mobile_or_desktop: "mobile" }) }}
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </>
  )
}
