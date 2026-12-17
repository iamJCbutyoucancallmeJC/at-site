import React from "react"
import type { Metadata } from "next"
import { Epilogue } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script"
import Nav from "@/components/nav"
import Footer from "@/components/footer"
import CartDrawer from "@/components/cart-drawer"
import KlaviyoOnsite from "@/components/klaviyo-onsite"
import { ArrivalStamp } from "@/components/arrival-stamp"
import { CartProvider } from "@/context/cart"
import "./globals.css"

const epilogue = Epilogue({ subsets: ["latin"], variable: "--font-sans", display: "swap" })

export const metadata: Metadata = {
  title: "Amy Tangerine",
  description: "Craft supplies, stickers, and die cuts by Amy Tangerine. Monthly Happy Mail subscription.",
  metadataBase: new URL("https://amytangerine.com"),
  openGraph: {
    title: "Amy Tangerine",
    description: "Craft supplies, stickers, and die cuts by Amy Tangerine. Monthly Happy Mail subscription.",
    url: "https://amytangerine.com",
    siteName: "Amy Tangerine",
    type: "website",
    // Default share image (design critic 2026-10). Pages that define their own
    // openGraph block (app/happy-mail/layout.tsx, app/blog/page.tsx) replace
    // this object wholesale, so they need their own `images` to show one.
    images: [{ url: "https://www.amytangerine.com/og.png", width: 1200, height: 630 }],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={epilogue.variable}>
      <body className="antialiased">
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script
              id="gtag-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){window.dataLayer.push(arguments);}
                  window.gtag = gtag;
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}', {
                    page_title: document.title,
                    send_page_view: true
                  });
                `,
              }}
            />
          </>
        )}
        {/* Klaviyo onsite (t1092): serves Klaviyo-native signup forms (the D3
            timed/exit-intent popup Amy designs in Klaviyo's builder) once the
            company id lands in Vercel env. Renders nothing until then, and
            nothing on chromeless routes (components/klaviyo-onsite, t1101). */}
        {process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID && (
          <KlaviyoOnsite companyId={process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID} />
        )}
        <CartProvider>
          <Nav />
          {children}
          <Footer />
          <CartDrawer />
        </CartProvider>
        <ArrivalStamp />
        <Analytics />
      </body>
    </html>
  )
}
