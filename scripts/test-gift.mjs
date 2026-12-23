// Run with node scripts/test-gift.mjs. No network calls or customer records.
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"
import { execFileSync } from "node:child_process"

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "at-gift-test-"))
try {
  execFileSync("./node_modules/.bin/tsc", ["lib/gift.ts", "--module", "commonjs", "--target", "es2020", "--skipLibCheck", "--outDir", dir])
  const { parseGiftDetails, giftProperties, giftNeedsHelp, GIFT_HELP_COPY } = createRequire(import.meta.url)(path.join(dir, "gift.js"))
  const gift = { firstName: " Test ", lastName: "Recipient", email: "recipient@example.com", senderName: "Giver", message: "Hello", start: "january", livesIn: "us", alreadyMember: "no" }
  assert.equal(parseGiftDetails(gift).firstName, "Test")
  for (const bad of [null, {}, { ...gift, email: "invalid" }, { ...gift, lastName: "" }, { ...gift, start: "tomorrow" }, { ...gift, message: "x".repeat(501) }]) {
    assert.equal(parseGiftDetails(bad), null)
  }
  // Order #4346: a recipient abroad, or one who is already a member, never reaches checkout.
  assert.equal(giftNeedsHelp(gift), null)
  for (const [field, value, why] of [["livesIn", "abroad", "abroad"], ["alreadyMember", "yes", "member"]]) {
    assert.equal(giftNeedsHelp({ ...gift, [field]: value }), why)
    assert.equal(parseGiftDetails({ ...gift, [field]: value }), null)
    assert.match(GIFT_HELP_COPY[why], /Before you buy, email help@amytangerine\.com/)
  }
  for (const field of ["livesIn", "alreadyMember"]) {
    assert.equal(parseGiftDetails({ ...gift, [field]: undefined }), null, `${field} must be answered`)
    assert.equal(parseGiftDetails({ ...gift, [field]: "maybe" }), null)
  }
  const attributes = Object.fromEntries(giftProperties(parseGiftDetails(gift)).map(({ key, value }) => [key, value]))
  assert.equal(attributes.__rc_gift_recipient_email, "recipient@example.com")
  assert.equal(attributes.__rc_gift_recipient_first_name, "Test")
  assert.equal(attributes.__rc_gift_recipient_last_name, "Recipient")
  assert.equal(attributes.__rc_gift_sender_name, "Giver")
  assert.match(attributes.__rc_gift_recipient_note, /Hello[\s\S]*6-Month \(per-delivery\)[\s\S]*January 2027/)
  assert.match(attributes.__rc_gift_recipient_note, /use this email address: recipient@example\.com/, "The claim page never says which email")
  assert.match(attributes.__rc_gift_recipient_note, /outside the US\? Don't claim it yet/)
  assert.equal(attributes.__rc_gift_notification_scheduled_at, undefined, "A January start request must not delay the redemption email")
  assert.match(giftProperties({ ...gift, start: "next" }).find((a) => a.key === "__rc_gift_recipient_note").value, /next batch/)
  const tomorrow = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  const dated = Object.fromEntries(giftProperties(parseGiftDetails({ ...gift, start: "next", send: "date", sendOn: tomorrow })).map(({ key, value }) => [key, value]))
  assert.equal(dated.__rc_gift_notification_scheduled_at, `${tomorrow}T11:00:00-05:00`, "A chosen day sends at 8 am Pacific")
  assert.equal(parseGiftDetails({ ...gift, send: "date", sendOn: "2027-01-20" }), null, "A January start must send by January 4")
  console.log("Gift validation and Recharge property contract passed")
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}
