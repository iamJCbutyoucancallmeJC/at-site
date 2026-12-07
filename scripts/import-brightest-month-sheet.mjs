// import-brightest-month-sheet.mjs  (vault t2427)
//
// Writes content/classes/brightest-month.ts from Amy's prompt Sheet, so no day
// is typed by hand: Amy edits the Sheet, this runs, JC reads the diff.
//
//   node scripts/import-brightest-month-sheet.mjs            write the file
//   node scripts/import-brightest-month-sheet.mjs --check    exit 1 if the file differs from the Sheet
//
// The Sheet ("Brightest Month 2027: 30 prompts", jc@linslow.com's Drive), tab
// Prompts, one row per day:
//   Day | Date | Week | Prompt | Photo | Printable | Video | Notes | Amy's Notes
// The Prompt cell is the day's title, a blank line, then one step per line; a
// paragraph after another blank line is a note shown under the steps.
//
// Read with the gws CLI under the Linslow profile (the same login the Sheet
// was built with); nothing here needs a key in the repo.
//
// Photo: a file name. Used only if the file is in public/images/classes/brightest-month/.
// Printable: file names, comma separated. Used only if the file is in
//   content/classes/brightest-month/files/ (the gated files route serves from there).
// Video: free text for the shoot plan, never read here. Bunny GUIDs go in
//   content/classes/brightest-month/videos.json once the cuts are uploaded
//   (scripts/bunny-upload.mjs prints them):
//   { "1": { "video": { "id": "GUID", "cues": [{ "at": 4.1, "key": "d01" }] },
//            "demo": [{ "id": "GUID", "caption": "..." }] } }
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"

const SHEET = "1RalrnfAGhkPJ3lboypWLgLog37dHkaHmEtBhRyISR0k"
const OUT = new URL("../content/classes/brightest-month.ts", import.meta.url)
const FILES_DIR = new URL("../content/classes/brightest-month/files/", import.meta.url)
const PHOTO_DIR = new URL("../public/images/classes/brightest-month/", import.meta.url)
const VIDEOS = new URL("../content/classes/brightest-month/videos.json", import.meta.url)
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

function readSheet() {
  const out = execFileSync("gws", ["sheets", "spreadsheets", "values", "get", "--params", JSON.stringify({ spreadsheetId: SHEET, range: "Prompts!A2:I31" })], {
    env: { ...process.env, GOOGLE_WORKSPACE_CLI_CONFIG_DIR: `${homedir()}/.config/gws-linslow` },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  })
  return JSON.parse(out.slice(out.indexOf("{"))).values ?? []
}

const clean = (s) => String(s ?? "").replace(/\r/g, "").trim()
const names = (cell) => clean(cell).split(",").map((s) => s.trim()).filter((s) => /\.[a-z0-9]{2,4}$/i.test(s))

const videos = existsSync(VIDEOS) ? JSON.parse(readFileSync(VIDEOS, "utf8")) : {}
const skipped = []
const days = readSheet().map((row) => {
  const day = Number(row[0])
  const paras = clean(row[3]).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const [title, stepsBlock = "", ...body] = paras
  const steps = stepsBlock.split("\n").map((s) => s.trim()).filter(Boolean)
  if (!Number.isInteger(day) || !title || !steps.length) throw new Error(`row for day ${row[0]}: needs a title and at least one step`)
  const d = { day, title, prompt: { key: `d${String(day).padStart(2, "0")}`, steps }, body: body.map((p) => p.replace(/\n/g, " ")) }
  const photo = names(row[4])[0]
  if (photo) {
    if (existsSync(new URL(photo, PHOTO_DIR))) d.photo = { src: `/images/classes/brightest-month/${photo}`, alt: `Amy's page for Day ${day}: ${title}` }
    else skipped.push(`day ${day}: photo ${photo} is not in public/images/classes/brightest-month/`)
  }
  const files = names(row[5]).filter((f) => {
    const have = existsSync(new URL(f, FILES_DIR))
    if (!have) skipped.push(`day ${day}: printable ${f} is not in content/classes/brightest-month/files/`)
    return have
  })
  if (files.length) d.files = files.map((name, i) => ({ name, label: files.length > 1 ? `Printable ${i + 1} (PDF)` : "Printable (PDF)" }))
  const v = videos[String(day)]
  if (v?.video) d.video = v.video
  if (v?.demo) d.demo = v.demo
  return d
})
if (days.length !== 30 || days.some((d, i) => d.day !== i + 1)) throw new Error(`expected days 1 to 30 in order, got ${days.map((d) => d.day).join(",")}`)

// Day 30 hands the twelve month prompts back in one list: every step in the last
// week that opens with a month name ("March: ...").
const monthly = []
for (const d of days) {
  for (const s of d.prompt.steps) {
    const m = s.match(/^([A-Z][a-z]+):\s+(.*)$/)
    if (m && MONTHS.includes(m[1])) monthly.push({ title: `${m[1]}.`, text: m[2] })
  }
}
if (monthly.length === 12) {
  days[29].extras = { label: "Your twelve prompts for 2027", intro: "One for each month, from the pages you set up this week.", items: monthly }
} else {
  skipped.push(`day 30: found ${monthly.length} month prompts, not 12, so the list is left off`)
}

const lit = (v) => JSON.stringify(v)
const dayBlock = (d) => {
  const lines = [`  {`, `    day: ${d.day},`, `    title: ${lit(d.title)},`]
  if (d.video) lines.push(`    video: ${lit(d.video)},`)
  if (d.demo) lines.push(`    demo: ${lit(d.demo)},`)
  lines.push(`    prompt: { key: ${lit(d.prompt.key)}, steps: ${lit(d.prompt.steps)} },`)
  lines.push(`    body: ${lit(d.body)},`)
  if (d.photo) lines.push(`    photo: ${lit(d.photo)},`)
  if (d.files) lines.push(`    files: ${lit(d.files)},`)
  if (d.extras) lines.push(`    extras: ${lit(d.extras)},`)
  lines.push(`  },`)
  return lines.join("\n")
}

const file = `// Day content for Brightest Month, the January 2027 class (vault t2427).
//
// GENERATED by scripts/import-brightest-month-sheet.mjs from Amy's prompt Sheet
// (${SHEET}). Do not edit a day here: edit the Sheet and run the script again.
// Video ids come from content/classes/brightest-month/videos.json; printables
// are served from content/classes/brightest-month/files/ by the gated files route.
//
// Server-only, like content/classes/glimmers.ts, whose types this file shares.

import "server-only"
import type { ClassDay, ContainerCue } from "./glimmers"

export const BRIGHTEST_MONTH_DAYS: ClassDay[] = [
${days.map(dayBlock).join("\n")}
]

// The welcome and the walkthrough just play: no cue sheet until the cuts exist.
export const BRIGHTEST_MONTH_CONTAINER: { welcome: ContainerCue[]; walkthrough: ContainerCue[] } = {
  welcome: [],
  walkthrough: [],
}
`

const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : ""
if (process.argv.includes("--check")) {
  if (current !== file) { console.error("content/classes/brightest-month.ts differs from the Sheet. Run the import."); process.exit(1) }
  console.log("content/classes/brightest-month.ts matches the Sheet")
} else {
  writeFileSync(OUT, file)
  console.log(`wrote 30 days to content/classes/brightest-month.ts${current === file ? " (no change)" : ""}`)
}
for (const s of skipped) console.log("left out:", s)
