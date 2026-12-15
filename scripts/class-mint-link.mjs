#!/usr/bin/env node
// Mint a permanent class link without a Shopify order (t2495).
//
// The Kajabi move (kajabi-shutdown-plan.md section 4): a past student of an old
// class gets a link keyed to a reference instead of an order number. Same token
// shape and secret as lib/class-access.ts mintClassToken, so the site verifies it
// the same way.
//
// The reference is derived from the student's email, not a row number: "kj"
// plus 14 characters of an HMAC of (slug, lowercased email). So the same person
// always gets the same link, whichever export the email came from, and help@ can
// re-send a lost link from the email alone (--email). An email that appears twice
// in a member list yields one link.
//
//   node scripts/class-mint-link.mjs <slug> --email someone@example.com   one student's link
//   node scripts/class-mint-link.mjs <slug> --csv members.csv              "email,ref,url" per unique email
//   node scripts/class-mint-link.mjs <slug> --ref <ref>                    a link for a fixed ref (tests)
//
// Env (.env.local): CLASS_ACCESS_SECRET (must match the deploy that will serve the
// link: production for real students, the preview env for a preview walk);
// MINT_BASE_URL or NEXT_PUBLIC_SITE_URL (optional; defaults to https://www.amytangerine.com).
// Prints links only; sends nothing. The output is a list of working credentials:
// keep it out of the vault and out of git.
import fs from "node:fs"
import path from "node:path"
import { createHmac } from "node:crypto"

const envFile = path.join(process.cwd(), ".env.local")
if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, "utf8").split("\n")) {
  const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "")
}
const SECRET = process.env.CLASS_ACCESS_SECRET || ""
if (SECRET.length < 16) { console.error("CLASS_ACCESS_SECRET missing"); process.exit(2) }
const BASE = (process.env.MINT_BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://www.amytangerine.com").replace(/\/$/, "")

const [slug, mode, arg] = process.argv.slice(2)
if (!slug || !["--email", "--csv", "--ref"].includes(mode) || !arg) {
  console.error("usage: class-mint-link.mjs <slug> --email addr | --csv file | --ref ref"); process.exit(2)
}

const hmac = (s) => createHmac("sha256", SECRET).update(s).digest("base64url")

function refFor(email) {
  return "kj" + hmac(`ref:${slug}:${email.trim().toLowerCase()}`).slice(0, 14)
}

function link(ref) {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(ref)) throw new Error(`bad ref "${ref}": letters, digits, _ and - only`)
  const payload = `1.${slug}.${ref}`
  return `${BASE}/classes/${slug}/access?k=${encodeURIComponent(`${payload}.${hmac(payload)}`)}`
}

if (mode === "--ref") {
  console.log(link(arg))
} else if (mode === "--email") {
  const ref = refFor(arg)
  console.log(`${arg.trim().toLowerCase()},${ref},${link(ref)}`)
} else {
  // Quote-aware split: a name like "Tan, Amy" must not shift the email column.
  const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((c) => c.replace(/,$/, "").trim().replace(/^"|"$/g, "").replace(/""/g, '"'))
  const lines = fs.readFileSync(arg, "utf8").split(/\r?\n/).filter(Boolean)
  const header = cells(lines[0]).map((h) => h.toLowerCase())
  const ei = header.indexOf("email")
  if (ei < 0) { console.error("no email column"); process.exit(2) }
  const seen = new Set()
  let blank = 0
  console.log("email,ref,url")
  for (const l of lines.slice(1)) {
    const email = (cells(l)[ei] || "").trim().toLowerCase()
    if (!email.includes("@")) { blank++; continue }
    if (seen.has(email)) continue
    seen.add(email)
    const ref = refFor(email)
    console.log(`${email},${ref},${link(ref)}`)
  }
  console.error(`${lines.length - 1} rows, ${seen.size} unique emails, ${blank} without an email`)
}
