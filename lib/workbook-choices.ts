// Amy's playbook choices page (/choices/<token>), server side. Server-only.
// (Named workbook until 12/15; identifiers keep the old word so her link and state hold.)
//
// The page is sealed in content/workbook-choices/sealed.json (this repo is public; the
// page holds draft copy). Each instance (jc = JC's test run, amy = Amy's) has a URL token;
// the token's hash finds the instance and a key derived from the token unwraps the page.
// Nothing here can open the page without the URL. Built by scripts/workbook-choices/build-page.mjs.
//
// State is kept in Neon (lib/db.ts, the class engine's database) in workbook_choices:
// one row per save, never updated in place, so no bad write can lose what she did.

import "server-only"
import { gunzipSync } from "node:zlib"
import { db, dbConfigured } from "@/lib/db"
import sealed from "@/content/workbook-choices/sealed.json"

type Box = { iv: string; ct: string }
type Sealed = { page: Box; instances: { label: string; id: string; key: Box }[] }
const SEALED = sealed as Sealed

export const MAX_BODY = 300_000 // bytes of a PUT body
export const MAX_SUMMARY = 100_000
const KEEP = 500 // newest rows kept per instance, plus the last row of every day

const TOKEN_RE = /^[A-Za-z0-9_-]{40,64}$/
const enc = new TextEncoder()
const sha = async (s: string): Promise<Uint8Array<ArrayBuffer>> => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))
const hex = (b: Uint8Array) => Buffer.from(b).toString("hex")
const b64 = (s: string): Uint8Array<ArrayBuffer> => new Uint8Array(Buffer.from(s, "base64"))

export type Instance = { label: string; token: string }

/** The instance for a URL token, or null. Only the two built tokens are accepted. */
export async function instanceFor(token: string): Promise<Instance | null> {
  if (!TOKEN_RE.test(token)) return null
  const id = hex(await sha(`wbc-id:${token}`))
  const hit = SEALED.instances.find((i) => i.id === id)
  return hit ? { label: hit.label, token } : null
}

async function open(key: Uint8Array<ArrayBuffer>, box: Box): Promise<Uint8Array<ArrayBuffer>> {
  const k = await crypto.subtle.importKey("raw", key, { name: "AES-GCM" }, false, ["decrypt"])
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(box.iv) }, k, b64(box.ct)))
}

// The first line of the plain-text summary, per instance.
const SUMMARY_HEAD: Record<string, string> = {
  amy: "PLAYBOOK CHOICES FROM AMY",
  jc: "PLAYBOOK CHOICES: JC'S TEST RUN (NOT AMY'S)",
}

const pageCache = new Map<string, string>()
/** The page HTML, unsealed with the instance's token. */
export async function pageHtml(inst: Instance): Promise<string> {
  const hit = pageCache.get(inst.label)
  if (hit) return hit
  const rec = SEALED.instances.find((i) => i.label === inst.label)!
  const contentKey = await open(await sha(`wbc-wrap:${inst.token}`), rec.key)
  const html = gunzipSync(await open(contentKey, SEALED.page)).toString("utf8")
    .replace("__WBC_SUMMARY_HEAD__", SUMMARY_HEAD[inst.label] ?? `PLAYBOOK CHOICES (${inst.label.toUpperCase()})`)
  pageCache.set(inst.label, html)
  return html
}

// ---- storage ----

let ready: Promise<void> | null = null
function ensureTable(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const sql = db()
      await sql`create table if not exists workbook_choices (
        id bigserial primary key,
        instance text not null,
        state jsonb not null,
        summary text not null default '',
        client_t bigint not null default 0,
        bytes integer not null,
        created_at timestamptz not null default now()
      )`
      await sql`create index if not exists workbook_choices_instance_id on workbook_choices (instance, id desc)`
    })().catch((e) => { ready = null; throw e })
  }
  return ready
}

export { dbConfigured }

export type Saved = { id: number; savedAt: string; clientT: number; state: unknown; summary: string }

export async function saveChoices(inst: Instance, state: object, summary: string, clientT: number, bytes: number): Promise<number> {
  await ensureTable()
  const sql = db()
  const rows = (await sql`insert into workbook_choices (instance, state, summary, client_t, bytes)
    values (${inst.label}, ${JSON.stringify(state)}::jsonb, ${summary}, ${clientT}, ${bytes}) returning id`) as { id: string }[]
  const id = Number(rows[0].id)
  if (id % 25 === 0) await prune(inst.label).catch((e) => console.error("[playbook choices] prune failed", (e as Error).message))
  return id
}

async function prune(label: string) {
  const sql = db()
  await sql`delete from workbook_choices w
    where w.instance = ${label}
      and w.id < (select id from workbook_choices where instance = ${label} order by id desc offset ${KEEP - 1} limit 1)
      and w.id not in (
        select distinct on (date_trunc('day', created_at)) id from workbook_choices
        where instance = ${label} order by date_trunc('day', created_at), id desc
      )`
}

type Row = { id: string; created_at: string; client_t: string; state: unknown; summary: string }
const toSaved = (r: Row): Saved => ({ id: Number(r.id), savedAt: new Date(r.created_at).toISOString(), clientT: Number(r.client_t), state: r.state, summary: r.summary })

/** The newest save (or a given version), or null. */
export async function latest(inst: Instance, version?: number): Promise<Saved | null> {
  await ensureTable()
  const sql = db()
  const rows = (version
    ? await sql`select id, created_at, client_t, state, summary from workbook_choices where instance = ${inst.label} and id = ${version}`
    : await sql`select id, created_at, client_t, state, summary from workbook_choices where instance = ${inst.label} order by id desc limit 1`) as Row[]
  return rows[0] ? toSaved(rows[0]) : null
}

export async function history(inst: Instance, limit = 50) {
  await ensureTable()
  const sql = db()
  const rows = (await sql`select id, created_at, client_t, bytes, state->>'step' as step from workbook_choices
    where instance = ${inst.label} order by id desc limit ${limit}`) as { id: string; created_at: string; client_t: string; bytes: number; step: string }[]
  const [{ n }] = (await sql`select count(*)::int as n from workbook_choices where instance = ${inst.label}`) as { n: number }[]
  return { count: n, versions: rows.map((r) => ({ id: Number(r.id), savedAt: new Date(r.created_at).toISOString(), clientT: Number(r.client_t), bytes: r.bytes, step: r.step })) }
}

export const PRIVATE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
}
