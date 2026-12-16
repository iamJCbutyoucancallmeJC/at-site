// /choices/<token>/state: the save and read path for the playbook choices page.
//
//   PUT (or POST) { state, summary, clientT }   save one version (append-only; body capped)
//   GET                                         newest save as JSON { instance, id, savedAt, clientT, state, summary }
//   GET ?format=text                            newest save's plain-text summary (the page's summary())
//   GET ?history=1                              the last 50 versions (id, time, step, size)
//   GET ?version=<id>                           one earlier version, JSON (add &format=text for its summary)
//
// Only the two built tokens are accepted; anything else is a 404. No personal data is kept
// beyond the page state and her notes: no IP, no user agent, no cookies.

import { NextResponse } from "next/server"
import { instanceFor, saveChoices, latest, history, dbConfigured, MAX_BODY, MAX_SUMMARY, PRIVATE_HEADERS } from "@/lib/workbook-choices"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

type Ctx = { params: Promise<{ token: string }> }
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: PRIVATE_HEADERS })

export async function GET(req: Request, { params }: Ctx) {
  const inst = await instanceFor((await params).token)
  if (!inst) return json({ error: "not found" }, 404)
  if (!dbConfigured()) return json({ error: "saving unavailable" }, 503)
  const url = new URL(req.url)
  try {
    if (url.searchParams.get("history")) return json({ instance: inst.label, ...(await history(inst)) })
    const v = url.searchParams.get("version")
    const version = v && /^\d{1,12}$/.test(v) ? Number(v) : undefined
    if (v && !version) return json({ error: "bad version" }, 400)
    const row = await latest(inst, version)
    if (url.searchParams.get("format") === "text") {
      return new Response(row ? row.summary + `\n\n(saved ${row.savedAt}, version ${row.id}, instance ${inst.label})\n` : "Nothing saved yet.\n", {
        status: row ? 200 : 404,
        headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
      })
    }
    if (!row) return json({ instance: inst.label, state: null, clientT: 0 })
    return json({ instance: inst.label, ...row })
  } catch (e) {
    console.error("[playbook choices] read failed", inst.label, (e as Error).message)
    return json({ error: "read failed" }, 500)
  }
}

async function save(req: Request, { params }: Ctx) {
  const inst = await instanceFor((await params).token)
  if (!inst) return json({ error: "not found" }, 404)
  if (!(req.headers.get("content-type") ?? "").startsWith("application/json")) return json({ error: "json only" }, 415)
  const declared = Number(req.headers.get("content-length") ?? "0")
  if (declared > MAX_BODY) return json({ error: "too large" }, 413)
  const raw = await req.text()
  const bytes = Buffer.byteLength(raw, "utf8")
  if (bytes > MAX_BODY) return json({ error: "too large" }, 413)
  let data: { state?: unknown; summary?: unknown; clientT?: unknown }
  try { data = JSON.parse(raw) } catch { return json({ error: "bad json" }, 400) }
  const state = data.state as Record<string, unknown> | null
  const okState = !!state && typeof state === "object" && !Array.isArray(state) && typeof state.step === "string" && !!state.sec && typeof state.sec === "object"
  if (!okState) return json({ error: "bad state" }, 400)
  const summary = typeof data.summary === "string" ? data.summary : ""
  if (summary.length > MAX_SUMMARY) return json({ error: "summary too long" }, 413)
  const clientT = typeof data.clientT === "number" && Number.isFinite(data.clientT) && data.clientT >= 0 && data.clientT < 1e14 ? Math.floor(data.clientT) : 0
  if (!dbConfigured()) return json({ error: "saving unavailable" }, 503)
  try {
    const id = await saveChoices(inst, state!, summary, clientT, bytes)
    return json({ ok: true, id })
  } catch (e) {
    console.error("[playbook choices] save failed", inst.label, (e as Error).message)
    return json({ error: "save failed" }, 500)
  }
}

export const PUT = save
export const POST = save
