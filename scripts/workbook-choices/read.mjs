// Read the playbook choices without opening the page.
//
//   node scripts/workbook-choices/read.mjs [amy|jc] [--json | --history | --version N] [--base URL] [--url]
//
// Default: Amy's newest save as plain text (the page's summary()). Tokens come from
// ~/.config/at-site/workbook-choices.json (written by build-page.mjs). --url prints the
// page address and stops. The base is the preview branch alias until this reaches main.

import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : undefined }
const who = args.find((a) => a === "amy" || a === "jc") ?? "amy"
const base = (opt("--base") ?? "https://at-site-git-preview-workbook-choices-jc-4986s-projects.vercel.app").replace(/\/$/, "")
const tokens = JSON.parse(readFileSync(join(homedir(), ".config", "at-site", "workbook-choices.json"), "utf8"))
const token = tokens.instances[who]
if (!token) { console.error(`no token for ${who}`); process.exit(1) }

const page = `${base}/choices/${token}`
if (args.includes("--url")) { console.log(page); process.exit(0) }

const q = new URLSearchParams()
if (args.includes("--history")) q.set("history", "1")
if (opt("--version")) q.set("version", opt("--version"))
if (!args.includes("--json") && !args.includes("--history")) q.set("format", "text")
const res = await fetch(`${page}/state${q.size ? "?" + q : ""}`, { cache: "no-store" })
const body = await res.text()
if (!res.ok && res.status !== 404) { console.error(`HTTP ${res.status}: ${body}`); process.exit(1) }
console.log(args.includes("--json") || args.includes("--history") ? JSON.stringify(JSON.parse(body), null, 2) : body)
