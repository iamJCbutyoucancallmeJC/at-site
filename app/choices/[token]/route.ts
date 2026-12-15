// GET /choices/<token>: Amy's workbook choices page (vault: Craft a Life You Love Workbook).
//
// Unlisted on purpose: not in the sitemap, not in robots.txt, not linked, not in /unlisted
// (the page holds draft copy about her family). Served as the tested single-file page,
// outside the site layout, so no GA4, Vercel Analytics or pixel is ever on it; the CSP
// below lets it talk only to this origin. Any token but the two built ones is a 404.

import { instanceFor, pageHtml, PRIVATE_HEADERS } from "@/lib/workbook-choices"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ")

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const inst = await instanceFor(token)
  if (!inst) return new Response("Not found", { status: 404, headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain; charset=utf-8" } })
  let html: string
  try {
    html = await pageHtml(inst)
  } catch (e) {
    console.error("[workbook choices] page did not open", (e as Error).message)
    return new Response("Not found", { status: 404, headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain; charset=utf-8" } })
  }
  return new Response(html, {
    status: 200,
    headers: { ...PRIVATE_HEADERS, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": CSP },
  })
}
