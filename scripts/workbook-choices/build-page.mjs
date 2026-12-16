// The playbook choices page (vault: Craft a Life You Love Playbook), served at /choices/<token>.
// (Amy renamed the workbook to a playbook on 12/15; the script folder, config file, table,
// localStorage key and route keep the old identifiers so her link and saved state keep working.)
//
//   node scripts/workbook-choices/build-page.mjs <path to amy-choices-prototype.html>
//
// Takes the tested single-file prototype as it is, swaps its send step for saving to
// the site (the patches below, each must match exactly once), and seals the result
// into content/workbook-choices/sealed.json.
//
// This repo is public and the page holds draft copy about Amy's family, so the page is
// never committed in the clear: it is gzipped and encrypted (AES-256-GCM) with a random
// content key, and that key is wrapped once per instance with a key derived from the
// instance's URL token. Only the URL opens it. The tokens live outside the repo in
// ~/.config/at-site/workbook-choices.json (created on first run, mode 600).

import { readFileSync, writeFileSync, existsSync, mkdirSync, chmodSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { randomBytes, createHash, createCipheriv } from "node:crypto"
import { homedir } from "node:os"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")
const OUT = join(ROOT, "content", "workbook-choices", "sealed.json")
const TOKENS = join(homedir(), ".config", "at-site", "workbook-choices.json")
const INSTANCES = ["jc", "amy"] // jc = JC's own test run; amy = Amy's

const src = process.argv[2]
if (!src) { console.error("usage: build-page.mjs <prototype.html>"); process.exit(1) }
let html = readFileSync(src, "utf8")

function patch(from, to, label) {
  const n = html.split(from).length - 1
  if (n !== 1) { console.error(`patch "${label}": expected 1 match, found ${n}`); process.exit(1) }
  html = html.replace(from, () => to)
}

// ---- the send step becomes saving ----

patch(`var SEND_TO = "jc@amytangerine.com";\n`, "", "no send address")

patch(
  `function load(){\n  try{\n    var s = JSON.parse(localStorage.getItem(KEY));`,
  `function load(raw){\n  try{\n    var s = raw!==undefined ? raw : JSON.parse(localStorage.getItem(KEY));`,
  "load takes a server copy",
)

patch(
  `function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }`,
  readFileSync(join(ROOT, "scripts", "workbook-choices", "sync.js"), "utf8").trim(),
  "save also goes to the site",
)

patch(
  `if(S.started && S.step!=="welcome"){ S.lastStep = S.step; S.step="welcome"; }\nrender();`,
  `if(S.started && S.step!=="welcome"){ S.lastStep = S.step; S.step="welcome"; }\nrender();\nstartSync();`,
  "start sync after first render",
)

patch(
  `case "mail":\n      S.sent="mail"; save();\n      window.location.href = "mailto:"+SEND_TO+"?subject="+encodeURIComponent("My playbook choices")+"&body="+encodeURIComponent(summary()+"\\n\\nSent from the playbook page.");\n      render(true); break;\n`,
  "",
  "no mail button handler",
)

patch(
  `var done = S.sent ? '<div class="note">'+(S.sent==="mail"?"Your email app has the note. Hit send and you are done.":"Copied. Paste it in a text or email to JC and you are done.")+'</div>' : "";`,
  `var done = '<div class="note">Your choices are already with JC. Every tap saves as you go, so there is nothing to send.</div>'+(S.sent==="copy"? '<p class="soft small">Copied.</p>' : "");`,
  "finish: already with JC",
)
patch(`'. You can send now and come back for the rest. The newest one wins.</div>'`, `'. You can stop here and come back for the rest. JC sees each change as you make it.</div>'`, "finish: still to do")
patch(`What goes to JC and Claude`, `What JC and Claude see`, "finish: kicker")
patch(`The full text, as sent`, `The full text`, "finish: full text")
patch(
  `'<div class="stack" style="margin-top:16px"><button class="btn primary" data-act="mail">Send my choices to JC</button>'+`,
  `'<div class="stack" style="margin-top:16px">'+`,
  "finish: no send button",
)
patch(`See everything and send what I have</button>`, `See everything so far</button>`, "map: see everything")
patch(`data-act="tofinish">See everything and send</button>`, `data-act="tofinish">See everything</button>`, "section done: see everything")
patch(`data-act="tofinish">Send what I have</button>`, `data-act="tofinish">See everything so far</button>`, "section done: link")
patch(`Your picks are saved on this device.`, `Your picks are saved.`, "welcome back")

// The summary header names the instance (the route fills it in per token).
patch(`out.push("PLAYBOOK CHOICES FROM AMY");`, `out.push("__WBC_SUMMARY_HEAD__");`, "summary header per instance")

// The artifact search hint is for claude.ai, not a web page.
html = html.replace(/<meta name="claude:search"[^>]*>\n?/, "")

// The saved indicator.
patch(
  `</style>\n</head>`,
  `#savestate{position:fixed;right:12px;bottom:calc(2px + env(safe-area-inset-bottom));font-size:12px;line-height:16px;color:var(--soft);z-index:6;pointer-events:none;transition:opacity .3s;opacity:.85}\n#savestate.pending{opacity:.45}\n#savestate.local{color:var(--orange-ink);opacity:1}\n</style>\n</head>`,
  "indicator style",
)

for (const w of ["mailto:", "SEND_TO", 'data-act="mail"']) {
  if (html.includes(w)) { console.error(`left over after patching: ${w}`); process.exit(1) }
}
// The reader-facing word is "playbook" (Amy, 12/15). Only the localStorage key keeps the old word.
const stray = html.replace(/amy-workbook-choices-v1/g, "").match(/.{0,40}workbook.{0,40}/gi)
if (stray) { console.error("\"workbook\" still in the page:\n" + stray.join("\n")); process.exit(1) }

// ---- tokens ----

let tokens
if (existsSync(TOKENS)) tokens = JSON.parse(readFileSync(TOKENS, "utf8"))
else {
  tokens = { note: "URL tokens for at-site /choices/<token>. Not in any repo.", instances: {} }
  for (const k of INSTANCES) tokens.instances[k] = randomBytes(32).toString("base64url")
  mkdirSync(dirname(TOKENS), { recursive: true })
  writeFileSync(TOKENS, JSON.stringify(tokens, null, 2) + "\n")
  chmodSync(TOKENS, 0o600)
  console.log("new tokens written to", TOKENS)
}

// ---- seal ----

const sha = (s) => createHash("sha256").update(s).digest()
function gcm(key, data) {
  const iv = randomBytes(12)
  const c = createCipheriv("aes-256-gcm", key, iv)
  const ct = Buffer.concat([c.update(data), c.final(), c.getAuthTag()]) // WebCrypto layout: tag appended
  return { iv: iv.toString("base64"), ct: ct.toString("base64") }
}

const contentKey = randomBytes(32)
const sealed = {
  note: "Sealed page for /choices/<token>; built by scripts/workbook-choices/build-page.mjs. Opens only with an instance URL token.",
  built: new Date().toISOString(),
  page: gcm(contentKey, gzipSync(Buffer.from(html, "utf8"), { level: 9 })),
  instances: INSTANCES.map((label) => {
    const t = tokens.instances[label]
    return { label, id: sha(`wbc-id:${t}`).toString("hex"), key: gcm(sha(`wbc-wrap:${t}`), contentKey) }
  }),
}
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify(sealed) + "\n")
console.log(`sealed ${html.length} bytes of page -> ${OUT}`)
