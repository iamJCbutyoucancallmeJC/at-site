// Day content for the Glimmers and Gratitude class (t1102).
//
// Server-only: imported by the gated pages, never shipped to the browser as a
// whole. Last year's 30 prompts loaded 2026-10-08 from Amy's Sheet (1vNyr6Wf) for the
// shoot; Amy's edited prompts + photos replace them in assembly week (Oct 19).
// Files named here are served from content/classes/glimmers/files/ by the
// gated files route, never from /public. Video ids are Bunny Stream GUIDs
// (scripts/bunny-upload.mjs prints them); videos never live in the repo.
// Every clip is normalized to -11 LUFS integrated, true peak under -1 dB
// (JC 10/14: same level everywhere, louder than the -14 first pass); the
// finals live in ~/Movies/AT/glimmers-final/ under their Bunny titles.

import "server-only"

export type Cue = {
  at: number // seconds into the video when the prompt column appears
  key: string // saved-answer key, e.g. "d07" or "welcome-grateful"
  pause?: boolean // hold the video until the student types or clicks play (unused since 10/14: nothing waits on typing)
  noField?: boolean // headline and line only, no text field
  label?: string // small-caps label over the field
}

// The day's instructions for the PAPER page, as numbered steps (JC ruled
// 10/14: the journal is the class; the page tells you what to do in it). The
// field under the steps is an optional one-line log of what went on the page.
// Day 30 lists every day as a map of the month and shows a day's line beside
// it only when the student left one (most never type one; d099, 12/4).
export type Prompt = {
  key: string // the saved-log key for the day
  steps: string[]
  quoteBack?: string // key of an earlier log line to show in orange above the field
}

// Text in a library lesson may carry inline links as [label](https://...), so a
// link can sit mid-sentence where the author put it (the library branch of app/classes/[slug]/day/[n]/page.tsx).
export type LessonListItem = string | { text: string; links: { label: string; href: string }[] }
export type LessonBlock =
  | { p: string; small?: boolean }
  | { list: LessonListItem[]; label?: string; ordered?: boolean }
  // A small-caps subhead inside a lesson ("Basic supplies", "Sketch").
  | { h: string }
  // A set-off passage (Fresh Takes lesson 5's permission slip).
  | { quote: string }
  // A photo or sketch from /public (photos are not secret, as with Glimmers).
  | { img: string; alt: string }
  // Someone else's public YouTube video, played in the lesson (BYY lesson 14's interview).
  | { youtube: string; title: string }

export type ClassVideo = { id: string; cues?: Cue[] }
// mp4: the size of the MP4 fallback that browsers without MSE (iPhone Safari) play,
// when 720p does not exist: Bunny makes no rendition above the source, so a 528p
// upload (The Creative Life: Documented chapters 3 to 5, t2497) needs "480p".
// poster: a frame chosen by eye from the video (public/classes/<slug>/poster-lNN.jpg),
// used in place of Bunny's automatic thumbnail, which often lands on Amy mid-word or
// a hand over the page (JC 12/17: "start on creatively interesting images").
export type ClassDemo = { id: string; caption: string; mp4?: string; poster?: string }
export type ClassPhoto = { src: string; alt: string }

export type ClassDay = {
  day: number
  title: string
  // A library class's module heading ("Module 1: Introduction to Traveler's
  // Notebooks"). The class home starts a new group where it changes.
  module?: string
  // The day's steps, rendered beside the circle video (if any) or on their own.
  // A library lesson (lib/classes isLibrary) has none: it is watched, not logged.
  prompt?: Prompt
  // Paragraphs of longer prose under the prompt, plain text.
  body: string[]
  // A library lesson's text in its author's order: paragraphs and lists interleaved
  // (Kajabi lessons mix them). Rendered after body; daily classes leave it unset.
  sections?: LessonBlock[]
  // Amy's page photo(s) for the day (path under /public is fine: photos are not secret).
  // A list stacks in the same column, first on top.
  photo?: ClassPhoto | ClassPhoto[]
  video?: ClassVideo
  // A longer landscape "here is mine" video under the steps (Amy's 2023 page
  // videos from Kajabi, 10/14; her 2026 hands-on clips, 10/29). Plain player, no
  // cues. A list plays as stacked players, first on top.
  demo?: ClassDemo | ClassDemo[]
  // Optional printable(s): file names inside content/classes/<slug>/files/.
  files?: { name: string; label: string }[]
  // An optional titled list under the body (Day 30's December prompts, 11/30).
  extras?: { label: string; intro?: string; items: { title: string; text: string }[] }
}

export const GLIMMERS_DAYS: ClassDay[] = [
  {
    day: 1,
    title: "Why Glimmers & Gratitude? Why now?",
    prompt: { key: "d01", steps: ["Open your journal to a fresh page and write the date.", "Notice one glimmer from today: the light through a window, the first sip, a song you forgot you loved.", "Write it down in one sentence. That is the whole practice."] },
    // Amy's 2023 Day 1 video from Kajabi, 16 min ("Glimmers are all around"; Amy asked for it 10/29).
    // Re-encoded at 4 Mbps for upload (the 16 Mbps original stalled); Bunny "glimmers-2023-d01".
    demo: { id: "0538ab24-d474-495a-a8f6-b8ae7d6112b6", caption: "Amy on why glimmers and gratitude matter, from the 2023 class. Sixteen minutes; watch what you like." },
    // Amy's welcome, her wording 10/29 (mail thread "Glimmers this week, and the Nevada permit").
    body: ["Welcome. I'm so glad you're here. Today is just about noticing. Start simple, start small.", "A glimmer is a small moment that makes you feel safe, calm, or quietly glad. The opposite of a trigger.", "The journal-setup printable is below, if you want something in hand to start with. Day 2 sets up the journal with it.", "Day 1 is about understanding why glimmers and gratitude are so important to our well-being and happiness. In the video we go over defining glimmers, recognizing glimmers, creativity and gratitude, and the ripple effect.", "We will explore why it is important to recognize and appreciate the small moments of joy and beauty in our lives. There are so many ways creativity can amplify the experience of gratitude. It can help us cultivate a more positive outlook and find joy in the everyday."],
    // Amy 10/27: link a printable on Day 1 so people can start with something in hand.
    // The files route gates a file by the FIRST day that names it, so this opens it Nov 1.
    files: [{ name: "printable-1-journal-setup.pdf", label: "Journal-setup printable (PDF)" }],
  },
  {
    day: 2,
    title: "Create your Glimmers & Gratitude journal",
    // Amy to camera, shot 10/8; Amy-only re-cut 10/14 (Bunny "glimmers-d02"): the 10/9 cut
    // carried JC's "Make a fun place for your glimmers to go". 6.4 s.
    video: { id: "fc46fd24-9302-4fe2-9e5e-418a3d4c2904", cues: [{ at: 6.1, key: "d02" }] },
    // First: Amy's 2026 hands-on setup, shot overhead 10/29 (IMG_0434-0446, cover sped 6x,
    // no talking; Bunny "glimmers-2026-d02-hands"). Then the 2023 Kajabi video, 25 min (JC 10/14).
    demo: [
      { id: "766c78a4-67b5-4779-b805-b211fc2a8879", caption: "Amy setting up this year's journal: the cover, then the first page. Two and a half minutes, no talking." },
      { id: "86628475-cb90-45ea-9d40-32a7a4e661bb", caption: "Amy setting up her journal, from the 2023 class. Twenty-five minutes; watch what you like." },
    ],
    prompt: { key: "d02", steps: ["Pick the notebook. Any notebook works.", "Write today's date on the first page.", "Make a fun place for your glimmers to go: a title, a doodle, a strip of tape.", "Print the journal-setup page and glue it in, if you want it."] },
    body: [],
    files: [{ name: "printable-1-journal-setup.pdf", label: "Printable (PDF)" }],
  },
  {
    day: 3,
    title: "Expanding your practice",
    // Amy to camera, shot 10/8 (IMG_4952), Amy-only cut 10/14 (Bunny "glimmers-d03"):
    // "I am so happy you're here. It's day three. What was one small good thing today?"
    video: { id: "990a4ed9-9564-4e74-bd82-3d8226891315", cues: [{ at: 4.8, key: "d03" }] },
    prompt: { key: "d03", steps: ["Name one small good thing from today. One sentence.", "Look back at your first two pages and add one thing you missed.", "Try an acronym for GRATITUDE: one word per letter."] },
    body: [],
  },
  {
    day: 4,
    title: "Somebody loves you",
    prompt: { key: "d04", steps: ["Find a handwritten note or card someone gave you.", "Add it to the journal. It does not have to be anything big.", "If you don't have one, ask someone to write a line in your journal for you."] },
    // Juni (5) painting her page and writing LOVE for Amy's journal, shot 11/9 with the two of them
    // talking; landscape, as it happened. Re-cut on Amy's 11/9 20:49 email: her table clip opens, the
    // painting follows, the LOVE card closes; the caption is Amy's text, verbatim, in place of a voice-over.
    // Bunny "glimmers-2026-d04-juni-page", 2:43.
    demo: { id: "3a3c131d-3698-43ce-8a71-7f4c4e29f4d5", caption: "This is my daughter Juniper, who is five, making her page for my journal in November 2026. Day four asked you to let someone else write in your book. This is what that looked like at our table. I asked her to write the word LOVE and I might make this into a LOVE list eventually." },
    body: [],
  },
  {
    day: 5,
    title: "Include a photo of you",
    // Amy's 2023 page video from Kajabi (glimmers-kajabi-video-pull-runbook). JC ruled 10/14:
    // in the class, on his call (supersedes the 9/23 "no 2023 replays" line for these four).
    demo: { id: "13a37ba2-fe55-4583-a2db-22cc89e29ee7", caption: "Amy's page, from the 2023 class." },
    prompt: { key: "d05", steps: ["Take a selfie smiling, or pick a recent photo you like.", "Print it and glue it in.", "Write what you're grateful for right now, and the story behind the photo."] },
    body: [],
  },
  {
    day: 6,
    title: "One small good thing",
    // Amy to camera, shot 10/8, square cut 10/9 (Bunny "glimmers-d06"): "Welcome to Day 6.
    // What was one small good thing today?" JC ruled 10/14: the prompt matches the clip.
    // (Last year's "Mondays are a fresh start" landed on a Friday this year anyway.)
    video: { id: "3d51088a-8a2f-451a-8d4f-5c4f1ab151ca", cues: [{ at: 2.4, key: "d06" }] },
    prompt: { key: "d06", steps: ["Write the date.", "Name one small good thing from today. One sentence is plenty."] },
    body: ["Almost a week in. This is the whole practice in one question, so today is a plain day: name it, write it down, done."],
  },
  {
    day: 7,
    title: "Paying it forward",
    prompt: { key: "d07", steps: ["Think of a time someone's kindness changed your day.", "Tell the story on the page.", "Name one way to pass it on this week."] },
    body: [],
  },
  {
    day: 8,
    title: "Looking back",
    prompt: { key: "d08", steps: ["Read back through this week's pages.", "Write down one everyday sweet moment you noticed.", "Look for a throughline. How can you keep noticing them?"] },
    body: [],
  },
  {
    day: 9,
    title: "Pencil it in",
    prompt: { key: "d09", steps: ["Pick an everyday object that holds meaning for you.", "Sketch it. This is not about talent, it's about the joy of making a mark.", "Add a line about why it matters."] },
    body: ["Let go of the idea that you can't draw."],
  },
  {
    day: 10,
    title: "Be free",
    prompt: { key: "d10", steps: ["Write what freedom feels like to you.", "List what you do with your free time.", "Circle the parts of freedom you're most grateful for."] },
    // Amy's yellow opening spread (her family, California) from the clip going on to the finished page,
    // shot overhead 11/9, re-timed 11/9 night to her own voice memo (2:13, hiss removed, no tonal cuts, mix at -14 LUFS), her
    // three cuts applied (Bunny "glimmers-2026-d10-currently-spread", 2:16); then Juni's page again so
    // this week's students see it without going back to Day 4 (Amy 11/9: "inserted in tomorrow or elsewhere").
    // Her finished Currently insert, two phone photos (Amy 11/10 05:57, "add these photos as well for Day 10").
    photo: [
      { src: "/classes/glimmers/d10-currently-window.jpg", alt: "Amy holding her finished Currently insert up to the window: the Currently list, Busy Hands Quiet Brain, Happy Go Lucky in letter beads, a checkerboard, a glossy orange heart, torn pink and polka-dot papers, with a bright pink circle behind." },
      { src: "/classes/glimmers/d10-currently-table.jpg", alt: "The same Currently insert flat on the table beside a torn lined page." },
    ],
    demo: [
      { id: "38d28c35-f75e-45c7-b097-2703245d2bf7", caption: "Amy making the opening spread of her journal, November 2026, and talking you through it: the stamp, a cluster she built on the first of the month, watercolor and gouache for the background, a star punch she has had for twenty years, stickers, and the pen outline around the words. Two minutes." },
      { id: "3a3c131d-3698-43ce-8a71-7f4c4e29f4d5", caption: "This is my daughter Juniper, who is five, making her page for my journal in November 2026. Day four asked you to let someone else write in your book. This is what that looked like at our table. I asked her to write the word LOVE and I might make this into a LOVE list eventually." },
    ],
    body: [],
  },
  {
    day: 11,
    title: "Ideas",
    // Amy to camera, shot 10/8; Amy-only re-cut 10/14 (Bunny "glimmers-d11"), 8.5 s.
    video: { id: "64dd6fa2-1581-4c7f-b27f-465b21cfe392", cues: [{ at: 8.2, key: "d11" }] },
    prompt: { key: "d11", steps: ["Print the Ideas tag, cut it out, and glue it in.", "Write about your outlook on ideas.", "How are you sparking ideas that inspire you?"] },
    // Amy's pink Glimmers & Gratitude title spread, start to finish, shot overhead 11/9, no talking,
    // 1x to 5x (the star-sticker pass). Bunny "glimmers-2026-d11-title-spread-v2", 2:57: ends on the finished pink spread
    // (v1 ran 19 s of the yellow Day 10 spread, IMG_0641, after it; cut 11/10). Music only: Amy 11/10, no voice-over needed.
    demo: { id: "bf0003d9-673c-4288-92c8-30080b97fc74", caption: "Amy making her Glimmers & Gratitude title spread, November 2026: hot pink and yellow ink, a sheet of star stickers (sped up), a few Paper World Las Vegas stickers, then the words stamped in. Three minutes, music only." },
    body: [],
    files: [{ name: "printable-2-ideas-tag.pdf", label: "Printable (PDF)" }],
  },
  {
    day: 12,
    title: "Rest",
    prompt: { key: "d12", steps: ["Write a few lines about your relationship with rest.", "Find a quote about rest that resonates and copy it onto the page."] },
    body: ["Rest is not the absence of activity but the presence of peace."],
  },
  {
    day: 13,
    title: "Finding light in the shadows",
    prompt: { key: "d13", steps: ["Think of a recent low-energy day.", "Write three glimmers that were in it anyway.", "Give thanks for them. How did noticing change the day?"] },
    body: [],
  },
  {
    day: 14,
    title: "A beautiful mess",
    prompt: { key: "d14", steps: ["Pick a mess, little or big, from your life right now.", "Journal about how it could be reframed as beautiful."] },
    body: [],
  },
  {
    day: 15,
    title: "Too good to be true",
    // Amy's 10/8 "Mid-month check-in" line is on Bunny as glimmers-d15 (de32d480), 2.2 s. Pulled
    // from the page 10/14: a two-second clip that does not say the prompt reads as a glitch.
    // Re-wire if the reshoot gives Day 15 a real read.
    prompt: { key: "d15", steps: ["Name an old idea that no longer serves you.", "Turn it into a fresh, positive one on the page.", "Magazine headings make good journal phrases, if you have one around."] },
    body: [],
  },
  {
    day: 16,
    // Was "Live session" from the 2023 Sheet; the Q&A is a video now (9/23 ruling), so the
    // title says what the day is (JC 10/15: nothing false stays). Amy's prompt pass may rename it.
    title: "Room to receive",
    prompt: { key: "d16", steps: ["How can you create more space for receiving? Write a few lines."] },
    body: ["The Q&A video, answering the questions from the box on the class page, lands there in the middle of the month."],
  },
  {
    day: 17,
    title: "Celebrating the everyday",
    // Amy's 2023 page video from Kajabi (glimmers-kajabi-video-pull-runbook). JC ruled 10/14:
    // in the class, on his call (supersedes the 9/23 "no 2023 replays" line for these four).
    demo: { id: "8dc2ec28-80a8-409e-b434-2a3614aa99a1", caption: "Amy's page, from the 2023 class." },
    prompt: { key: "d17", steps: ["Pick a quote that resonates with you right now.", "Write it in your notebook with the supplies on hand, any way that delights you."] },
    body: [],
  },
  {
    day: 18,
    title: "Work in progress",
    // Amy to camera, shot 10/8, square cut 10/9 (Bunny "glimmers-d18")
    video: { id: "34fad9d1-6fd3-4ff4-967d-431d19b263d4", cues: [{ at: 5.3, key: "d18" }] },
    prompt: { key: "d18", steps: ["Print the Work in Progress page and add it to your journal.", "Write about where you have let yourself be imperfect.", "How did it grow you?"] },
    body: [],
    files: [{ name: "printable-3-work-in-progress.pdf", label: "Printable (PDF)" }],
  },
  {
    day: 19,
    title: "Finding comfort",
    prompt: { key: "d19", steps: ["List what brings you comfort: tea, blankets, hugs, rain, a stroll, a candle.", "Add it to your journal in a creative way. A list is fine."] },
    body: [],
  },
  {
    day: 20,
    title: "Ticket or token",
    // Amy's 2023 page video from Kajabi (glimmers-kajabi-video-pull-runbook). JC ruled 10/14:
    // in the class, on his call (supersedes the 9/23 "no 2023 replays" line for these four).
    demo: { id: "44d91e54-4030-4ae4-9ca8-5bd86844ccbb", caption: "Amy's page, from the 2023 class." },
    prompt: { key: "d20", steps: ["Find a ticket stub or a small token with a story.", "Glue it in.", "Write the quirky story tied to it, and how it captures the moment."] },
    body: [],
  },
  {
    day: 21,
    title: "Embracing chaos",
    prompt: { key: "d21", steps: ["Take some of the supplies you love and create just for the sake of it.", "No plan beyond that. Write a line about how it felt."] },
    body: [],
  },
  {
    day: 22,
    title: "Habits and happiness",
    prompt: { key: "d22", steps: ["You're past the 21 days. Write what you've noticed about habits and happiness.", "List the habits that bring you joy."] },
    body: [],
  },
  {
    day: 23,
    title: "Giving thanks",
    prompt: { key: "d23", steps: ["Notice one ordinary thing today.", "Take a photo or a little video of it.", "Write about it and give thanks."] },
    body: [],
  },
  {
    day: 24,
    title: "Things people say",
    prompt: { key: "d24", steps: ["Write down something someone said that delighted you.", "Add who said it and when."] },
    body: [],
  },
  {
    day: 25,
    title: "Where you live",
    prompt: { key: "d25", steps: ["Write what you love about where you live."] },
    body: [],
  },
  {
    day: 26,
    title: "Nourishing",
    // Amy to camera, shot 10/8, square cut 10/9 (Bunny "glimmers-d26")
    video: { id: "136146a1-7e59-47f2-8b3b-c7a8a684e352", cues: [{ at: 7.2, key: "d26" }] },
    prompt: { key: "d26", steps: ["Print the Nourishing page and add it in.", "Give a shout-out to this week's meals and whoever made them.", "Bonus points for food stickers."] },
    body: [],
    files: [{ name: "printable-4-nourishing.pdf", label: "Printable (PDF)" }],
  },
  {
    day: 27,
    title: "Progress over perfection",
    prompt: { key: "d27", steps: ["Write about where you have seen progress recently.", "How has gratitude played a role in appreciating the change?"] },
    body: [],
  },
  {
    day: 28,
    title: "Embracing contrast",
    prompt: { key: "d28", steps: ["Can you be grateful for something you wish had never happened? Write about it.", "If that feels too deep, find a quote that resonates instead."] },
    body: [],
  },
  {
    day: 29,
    title: "In your dreams",
    prompt: { key: "d29", steps: ["Are you dreaming big enough? Write about it.", "What does following your dreams unlock? Are you taking action?"] },
    body: [],
  },
  {
    day: 30,
    title: "Thirty little pages",
    // Amy's 2023 page video from Kajabi (glimmers-kajabi-video-pull-runbook). JC ruled 10/14:
    // in the class, on his call (supersedes the 9/23 "no 2023 replays" line for these four).
    demo: { id: "1d56473f-eea7-44ae-94d8-720df3356722", caption: "Amy's journal at the end of the 2023 class." },
    // Amy to camera, shot 10/8; Amy-only re-cut 10/14 (Bunny "glimmers-d30"), 4.4 s.
    video: { id: "8bf24e75-84aa-4a26-b884-a64e268b1ed8", cues: [{ at: 4.1, key: "d30" }] },
    // Step 3 was "Your thirty log lines are below." Almost nobody types the optional
    // line (6 of 120 on Day 1, 3 on Day 2: the writing is on paper, by design), so the
    // list below is a map of the month with any typed lines beside their day (d099, 12/4).
    prompt: { key: "d30", steps: ["Read back through the month, page by page.", "Write what you notice.", "Use the list below as a map of the month."] },
    body: ["Gratitude is not a 30-day practice, it's a lifelong one. Your journal is not complete, it is full."],
    // Amy 11/30 on thread 1a1ed34bef8101cb: "let's do all of them, as is!" (the ten from JC's 11/20 note).
    extras: {
      label: "Prompts for December",
      intro: "I promised you a few prompts for December. Pick and choose freely.",
      items: [
        { title: "Little lights.", text: "String lights, a candle, the sunset at 4:30. Notice one light that made you stop, and add it to the page." },
        { title: "Holiday mail.", text: "Glue in a card or an envelope you got this month. Write a line about who sent it." },
        { title: "Wrapped up.", text: "Save a scrap of wrapping paper, a ribbon or a gift tag. Write what was inside, or who it was for." },
        { title: "A tradition.", text: "Write about one, old or new, and where it came from. If you don't have one, start a small one." },
        { title: "Around the table.", text: "Pick a meal or a gathering this month. Who was there, and what did someone say that you want to remember?" },
        { title: "The shortest day.", text: "December 21 is the longest night of the year. Write how you're resting this season, and let the page be quiet." },
        { title: "Small moments.", text: "Look back over the whole year and list your top five small moments. Not the big ones." },
        { title: "A thank-you.", text: "Write a note to someone who made your year better. Bonus points if you send it." },
        { title: "Done is better than perfect.", text: "Find a page you started this year and never finished. Finish it, or leave it and write why that's okay." },
        { title: "One word.", text: "Pick one word you want to carry into 2027. Letter it big, with whatever supplies are on hand." },
      ],
    },
  },
]

export function getGlimmersDay(n: number): ClassDay | null {
  return GLIMMERS_DAYS.find((d) => d.day === n) ?? null
}

// Cue sheets for the two container videos (Bunny GUIDs come from the registry
// via env; the timestamps are set after the Oct 8 shoot once the cuts exist).
export type ContainerCue = Cue & { headline: string; instruction?: string }
export const GLIMMERS_CONTAINER: { welcome: ContainerCue[]; walkthrough: ContainerCue[] } = {
  // Script 2, the welcome (0:53, Bunny "glimmers-welcome"). JC ruled 10/14: the welcome just
  // plays. No cues, so the circle never shrinks to make room for a column, and no field
  // (naming the notebook was the one typed beat; dropped). The beats, for the record:
  // 0:03 "Welcome to day one", 0:22 "A journal. Any journal.", 0:41 "The one rule."
  welcome: [],
  // Script 3, the walkthrough. Beat 3 does a prompt for real; the student does one too, on paper.
  walkthrough: [
    { at: 60, key: "walkthrough-try", headline: "Try one now.", instruction: "Read the steps, write the date, two or three lines. That is a day.", noField: true },
  ],
}
