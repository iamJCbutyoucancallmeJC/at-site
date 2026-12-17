// Lessons for "A Modern Take on Brush Lettering" (t2495), a self-paced library
// class moved over from Kajabi (course 26340) for its past students.
//
// Source: the 10/27 Kajabi archive (kajabi-course-archive-2026-10-27.md):
// lesson text from kajabi-lessons-2026-10-27.json (productId 26340), videos from
// the Wistia HD renditions listed in video-manifest.json, the workbook
// (TCL_BrushLettering_Workbookv4.pdf) from the archive's brush-lettering/files
// folder in Linslow Drive.
//
// Amy's text is kept word for word and in her order, block by block. The only
// changes, all of them here:
//   1. Titles: Kajabi's ALL-CAPS titles are set in sentence case, and the
//      workbook unit (a "Downloads" section on Kajabi, before the six video
//      lessons) is titled "Start here: the workbook" so it reads as lesson 1.
//   2. Supply links: her goo.gl short links were followed on 2026-12-15. The four
//      that land on Amazon go straight to the product with her own affiliate tag
//      (wwwamytangeri-20, as in the originals). The two go.magik.ly links did not
//      answer and the Simon Says one was a ShareASale wrapper, so those lines keep
//      the product name without that link.
//
// Videos: Bunny Stream GUIDs from scripts/bunny-upload.mjs, titled
// "brush-lettering-l02" to "-l07" (lesson numbers). Audio normalized to -11 LUFS
// integrated like the Glimmers clips; picture copied untouched (1080p; lesson 3
// is 720p as Amy uploaded it).
//
// Server-only: imported by the gated pages. The workbook is served from
// content/classes/brush-lettering/files/ by the gated files route.

import "server-only"
import type { ClassDay } from "@/content/classes/glimmers"

const amazon = (asin: string) => `https://www.amazon.com/dp/${asin}?tag=wwwamytangeri-20`

export const BRUSH_LETTERING_LESSONS: ClassDay[] = [
  {
    day: 1,
    title: "Start here: the workbook",
    body: [],
    sections: [
      { p: "Welcome to the class. Before you start the first lesson, please take a moment to download this companion workbook. Feel free to print out as many of the pages as you need, and good luck! Share your progress using #ATbrushlettering." },
      { p: "Please note this workbook is for private, student use only and should not be copied or distributed without express written consent of Amy Tan and The Creative Life team.", small: true },
    ],
    files: [{ name: "brush-lettering-workbook.pdf", label: "Download the workbook (PDF)" }],
  },
  {
    day: 2,
    title: "Supplies and warmup",
    demo: { id: "02bc6798-6127-4315-b6c8-812a57f5fe75", poster: "/classes/brush-lettering/poster-l02.jpg", caption: "Supplies and warmup. 14 minutes." },
    body: [],
    sections: [
      { p: "In this lesson I share popular brushes, paints and paper, and I reveal my go-to supplies for brush lettering." },
      { p: "The goals for this stage are to:" },
      {
        list: [
          "Show steps to prep your brush before putting it to paper",
          "get comfortable holding your brush",
          "get a feel for the relation between pressure, angle of brush and line form",
          "learn the ratio of water to paint that you're comfortable with",
          "develop some good muscle memory by practicing up strokes, downstrokes and a few other forms that get you ready to start lettering.",
        ],
      },
      { p: "Before moving on to the next lesson, make sure you feel comfortable with each of the warm up excercises. Find your flow and enjoy practicing!" },
      { p: "I strongly encourage you to use the supplies you may already own that are similar to the ones I use. If you're going to spend money on anything I would recommend the Tim Holtz Detailer Brush. You can also get ones with a larger tip if you're finding that it's too thin for your natural handwriting style." },
      {
        label: "Favorite supplies",
        list: [
          { text: "Watercolor set", links: [{ label: "Amazon", href: amazon("B013S1A4Q2") }] },
          { text: "Tim Holtz Detailer Tip Brush", links: [{ label: "Amazon", href: amazon("B007FXPGVS") }] },
          "#2 Round Brush",
          { text: "Koi Watercolor Set 30 Colors", links: [{ label: "Amazon", href: amazon("B01BKABXOA") }] },
          { text: "Koi Watercolor Set 24 Colors", links: [{ label: "Amazon", href: amazon("B001OVG40E") }] },
          { text: "American Crafts White cardstock", links: [{ label: "Amazon", href: amazon("B001O5QJ5K") }] },
        ],
      },
    ],
  },
  {
    day: 3,
    title: "Alphabet: A to lower case E",
    demo: { id: "e84f2f82-6c45-4a1b-a39f-d4d60d4092ec", poster: "/classes/brush-lettering/poster-l03.jpg", caption: "Alphabet, A to lower case E. 11 minutes." },
    body: [],
    sections: [
      { p: "In this section we'll be lettering \"A\" to lower case \"E\" of the alphabet." },
      { p: "Before we get to lettering, I encourage you to start with a few minutes of warm ups using the exercises we learned in the last lesson." },
      { p: "As you go through this lesson I want to encourage you to focus on the three \"P's\" of success. They are:" },
      { list: ["Process", "Practice", "Patience"], ordered: true },
      { p: "It's going to take time for you to find your own style so enjoy the process." },
      {
        list: [
          "Be conscious of how you are holding your brush",
          "Relax your shoulders",
          "Break each letter down into the up and down strokes (refer to the workbook for letter by letter breakdowns)",
        ],
      },
      { p: "It may take a few days or weeks before you feel comfortable, so keep practicing and be patient with yourself, I promise you'll get there." },
    ],
  },
  {
    day: 4,
    title: "Alphabet: upper case E to H",
    demo: { id: "ddc3825d-d8b6-4ff5-b9ea-36b991ec000e", poster: "/classes/brush-lettering/poster-l04.jpg", caption: "Alphabet, upper case E to H. 9 minutes." },
    body: [],
    sections: [{ p: "Alphabet continued. This video features letters upper case \"E\" through to \"H.\"" }],
  },
  {
    day: 5,
    title: "Alphabet: I to O",
    demo: { id: "1081cc1d-caf0-4548-9095-4b8b5aa0a559", poster: "/classes/brush-lettering/poster-l05.jpg", caption: "Alphabet, I to O. 8 minutes." },
    body: [],
    sections: [{ p: "Alphabet continued. Letters \"I-O\"." }],
  },
  {
    day: 6,
    title: "Alphabet: P to Z",
    demo: { id: "81024918-ec65-4660-9a33-9bd694a88b0e", poster: "/classes/brush-lettering/poster-l06.jpg", caption: "Alphabet, P to Z. 8 minutes." },
    body: [],
    sections: [{ p: "Alphabet continued. Letters \"P-Z\"." }],
  },
  {
    day: 7,
    title: "Putting it all together with scripting",
    demo: { id: "38227ea6-e9f9-471d-a9b6-6b891ccddc8f", poster: "/classes/brush-lettering/poster-l07.jpg", caption: "Putting it all together with scripting. 10 minutes." },
    body: [],
  },
]
