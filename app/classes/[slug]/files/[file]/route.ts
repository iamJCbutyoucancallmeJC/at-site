// GET /classes/[slug]/files/[file] : a class printable, behind the same
// cookie as the pages. Files live in content/classes/<slug>/files/ (NOT
// /public, which is served to anyone), and only a file some day of the class
// names is ever read (lib/class-content isClassFile), so a path can't reach
// anything else. The day that names the file must be open by date too.
//
// next.config.mjs lists content/classes/** in outputFileTracingIncludes so the
// files ship with the serverless function.

import { NextResponse } from "next/server"
import { promises as fs } from "node:fs"
import path from "node:path"
import { getClass, isDayOpenOn } from "@/lib/classes"
import { viewerDate } from "@/lib/class-viewer"
import { getClassClaim } from "@/lib/class-session"
import { getClassDays, downloadName } from "@/lib/class-content"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
}

// ASCII fallback plus the UTF-8 form, so an apostrophe or accent survives.
function disposition(saveAs: string): string {
  const ascii = saveAs.normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/"/g, "")
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(saveAs)}`
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await ctx.params
  const c = getClass(slug)
  if (!c) return new NextResponse("Not found", { status: 404 })
  const claim = await getClassClaim(slug)
  if (!claim) return new NextResponse("Locked", { status: 403 })

  // Allow-list: the file must be named by an OPEN day of this class.
  const name = decodeURIComponent(file)
  const owner = getClassDays(slug).find((d) => d.files?.some((f) => f.name === name))
  const entry = owner?.files?.find((f) => f.name === name)
  if (!owner || !entry) return new NextResponse("Not found", { status: 404 })
  if (!isDayOpenOn(c, owner.day, await viewerDate())) return new NextResponse("Not yet", { status: 403 })

  const ext = path.extname(name).toLowerCase()
  const type = TYPES[ext]
  if (!type) return new NextResponse("Not found", { status: 404 })

  const abs = path.join(process.cwd(), "content", "classes", slug, "files", path.basename(name))
  let bytes: Buffer
  try {
    bytes = await fs.readFile(abs)
  } catch {
    return new NextResponse("Not found", { status: 404 })
  }
  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": type,
      // Saved under the button's words, not the file on disk (finding A4, 12/17).
      "Content-Disposition": disposition(downloadName(c.title, entry)),
      "Cache-Control": "private, no-store",
    },
  })
}
