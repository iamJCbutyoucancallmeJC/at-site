// Server-side bot check for signup forms (the events + Japan waitlist).
// It reads only what was posted, so it also covers bots that skip the page and
// post straight to the API. Pair it with the hidden `website` honeypot field.
//
// Two signals, both taken from the 47 bot signups of Aug to Dec 2026:
//   1. A Gmail address with 4 or more dots in the local part. Gmail ignores the
//      dots, so one inbox passes as many addresses ("ro.g.ulo.q.ox.33@gmail.com").
//   2. A first AND last name of random letters ("Wqobd Lhegjomm"). Each name is
//      scored by its letter pairs: a pair rare in real names counts 1, a pair not
//      seen in them counts 3. Both names must score, 7 or more together, so one
//      unusual name, or a single name, never trips it.
//
// Tuned to let people through: of 6,890 two-part customer names and 77 hard
// international ones it flags none. It catches 40 of those 47 bots; the honeypot
// is there for the rest.
//
// The tables: letter -> letters seen after it in real names, "^" for the start of
// a name and "$" for the end. Counts only, no customer names.

const COMMON: Record<string, string> = {
  "^": "abcdefghijklmnopqrstuvwyz",
  a: "$abcdefghijklmnoprstuvwxyz",
  b: "$abeilorsuy",
  c: "$acehikloruyz",
  d: "$adeghilmnorstuwy",
  e: "$abcdefghijklmnoprstuvwxyz",
  f: "$aefilortu",
  g: "$aeghilmnorstuw",
  h: "$aeilmnorstuwy",
  i: "$abcdefgjklmnoprstuvxyz",
  j: "$aeiou",
  k: "$aehiklmnorsuy",
  l: "$abcdefghiklmopstuvy",
  m: "$abceimoprsuy",
  n: "$abcdefghijklnorstuwyz",
  o: "$abcdefghiklmnoprstuvwxyz",
  p: "$aehiloprsu",
  q: "u",
  r: "$abcdefghiklmnopqrstuvwyz",
  s: "$abcehiklmopqstuwyz",
  t: "$acehilmnorstuwyz",
  u: "$abcdefghiklmnprstyz",
  v: "$aeiory",
  w: "$aehilnosy",
  x: "$a",
  y: "$acdeiklmnorstu",
  z: "$aeioyz",
}

const RARE: Record<string, string> = {
  "^": "x",
  a: "q",
  b: "dhjn",
  c: "dgmnqst",
  d: "bfjkvz",
  f: "jkms",
  g: "bcdy",
  h: "bcdhjk",
  i: "hiqw",
  j: "chknsy",
  k: "gjvw",
  l: "jnrwz",
  m: "dhklnt",
  n: "qx",
  o: "jq",
  p: "fkty",
  q: "$i",
  r: "j",
  s: "dgjnrv",
  t: "fgjkx",
  u: "ovwx",
  v: "gklsu",
  w: "kruz",
  x: "eiotu",
  y: "bfgvwx",
  z: "bcdghklstuw",
}

const MAX_GMAIL_DOTS = 3
const NAME_THRESHOLD = 7

// Accents come off, "LeeAnn" splits in two, and any other character (a hyphen, a
// space, a letter outside a-z) ends a part. A name in another script scores 0.
function nameParts(name: string): string[] {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
}

function oddness(name: string): number {
  let score = 0
  for (const part of nameParts(name)) {
    const s = `^${part}$`
    for (let i = 0; i < s.length - 1; i++) {
      if (COMMON[s[i]]?.includes(s[i + 1])) continue
      score += RARE[s[i]]?.includes(s[i + 1]) ? 1 : 3
    }
  }
  return score
}

export function looksLikeRandomName(firstName: string, lastName: string): boolean {
  const first = oddness(firstName)
  const last = oddness(lastName)
  return first > 0 && last > 0 && first + last >= NAME_THRESHOLD
}

export function isDotStuffedGmail(email: string): boolean {
  const [local = "", domain = ""] = email.toLowerCase().split("@")
  if (domain !== "gmail.com" && domain !== "googlemail.com") return false
  return local.split("+")[0].split(".").length - 1 > MAX_GMAIL_DOTS
}

/** Why a signup looks automated, or null when it looks like a person. */
export function botReason(signup: { email: string; firstName?: string; lastName?: string }): string | null {
  if (isDotStuffedGmail(signup.email)) return "dotted-gmail"
  if (looksLikeRandomName(signup.firstName ?? "", signup.lastName ?? "")) return "random-name"
  return null
}
