// Lessons for "The Creative Life: Documented" (t2497), Amy and Jamie Waters' self-paced
// class moved over from Kajabi (course 3442, 320 members on 10/27) for its past
// students. Same shape as Brush Lettering (t2495) and Fresh Takes (t2496).
//
// Source: the 10/27 Kajabi archive (kajabi-course-archive-2026-10-27.md): lesson
// text from kajabi-lessons-2026-10-27.json (productId 3442), all five chapters in
// Kajabi's order, one lesson each; videos from video-manifest.json (the Wistia HD
// rendition for chapters 1 and 2; chapters 3 to 5 have only the original upload,
// 938x528, as Amy uploaded them, so their iPhone fallback is the 480p MP4: Bunny
// makes no 720p from a 528p source); the five class PDFs from the archive's
// creative-life-documented/files folder in Linslow Drive; the two photos from
// Kajabi's image CDN (pulled 2026-12-17, resized to 1400px, in
// public/classes/creative-life-documented/).
//
// Amy's and Jamie's text is kept word for word and in their order. The changes, all
// of them here:
//   1. Titles: Kajabi's "Chapter 1:" prefixes are dropped, since lesson n is chapter
//      n, and the names are set in sentence case.
//   2. Kajabi furniture: chapter 1's "Have fun and feel free to comment below, and
//      we'll see you in Unit 2 next week!" reads "Have fun, and we'll see you in
//      Unit 2!" (the site has no comments, and every chapter is open at once).
//   3. The class PDFs were 16 to 18 MB each; they are re-saved at 200 dpi (6 to 7 MB,
//      14 pages each, every page and every word intact) so they download on a phone.
//
// Credit: the class is Amy's and Jamie Waters'. Her name stays on the class home
// (the tagline), in chapter 4's sign-off and throughout the PDFs (kajabi-shutdown-plan.md
// section 8, item 8: silence means it moves as it is, with her credit kept).
//
// Videos: Bunny Stream GUIDs from scripts/bunny-upload.mjs, titled
// "creative-life-documented-l01" to "-l05". Audio normalized toward -11 LUFS
// (two-pass loudnorm, true peak held at -1 dB, so it lands at -12 to -11.7) like the
// other classes; picture copied untouched.
//
// Server-only: imported by the gated pages. The PDFs are served from
// content/classes/creative-life-documented/files/ by the gated files route.

import "server-only"
import type { ClassDay, LessonBlock } from "@/content/classes/glimmers"

const img = (name: string, alt: string): LessonBlock => ({ img: `/classes/creative-life-documented/${name}.jpg`, alt })
const booklet = (n: number) => ({ name: `chapter-${n}-workbook.pdf`, label: `Download the Chapter ${n} booklet (PDF, 14 pages)` })

export const CREATIVE_LIFE_DOCUMENTED_LESSONS: ClassDay[] = [
  {
    day: 1,
    title: "Inspiration as verb",
    demo: { id: "14adedd3-bf46-41da-9816-61848796f2f4", poster: "/classes/creative-life-documented/poster-l01.jpg", caption: "Inspiration as verb. 3 minutes." },
    body: [],
    sections: [
      { p: "Welcome to Unit 1 of the Creative Life Documented!" },
      { p: "We've all been there. You know you have work to do, but you just aren't feeling inspired. Everything you try feels stale, you are repeating yourself or you are just stuck in a rut." },
      { p: "Through a series of ten all new projects broken down in the PDF booklet linked to this exercise, we will reveal tips and tricks to getting cracking when you aren't feeling inspired to create." },
      { p: "Projects in this unit include:" },
      { list: ["midori notebook spread", "planner spread", "scrapbook layout", "mini book spread", "free for all bonus project"] },
      { p: "The PDF booklet also features bonus prints and homework assignments to help you put into action what you've learned. To get started, watch the video and then download the PDF booklet." },
      { p: "Have fun, and we'll see you in Unit 2!" },
      img("l01-01", "The chapter 1 projects laid out on a white table: a traveler's notebook, a planner, a scrapbook layout, mini books, watercolors and tape"),
    ],
    files: [booklet(1)],
  },
  {
    day: 2,
    title: "Time is on your side",
    demo: { id: "2dc97ca7-3448-400a-a4f9-1b22dfd3d569", poster: "/classes/creative-life-documented/poster-l02.jpg", caption: "Time is on your side. 4 minutes." },
    body: [],
    sections: [
      img("l02-01", "The chapter 2 projects spread across a work table: planner pages, journaling cards, mini albums and supplies"),
      { p: "'I have way too much time to get everything done,' said no one ever." },
      { p: "This week we share our tips on getting more of your creative projects done in less time, while encouraging you to take stock of where you are investing your time and what you can do to 'hack away at the inessentials' in your life to free up more time for creative expression and documentation. Watch the video, then download the PDF and dig in, it's about time!" },
    ],
    files: [booklet(2)],
  },
  {
    day: 3,
    title: "The myth of creative genius",
    demo: { id: "a8ac066d-eeb4-4258-a322-363ee0ef221a", poster: "/classes/creative-life-documented/poster-l03.jpg", caption: "The myth of creative genius. 5 minutes.", mp4: "480p" },
    body: [],
    sections: [
      { p: "In this week's lesson we take on DOUBT, and other obstacles we face to living our best creative life. Check out the video and then download the PDF to learn six great practices to putting doubt behind you so you can get on to the work of creative expression. Ten new projects, tons of great insight, get started now!" },
    ],
    files: [booklet(3)],
  },
  {
    day: 4,
    title: "Putting the scrap back in scrapbooking",
    demo: { id: "a9c9e00e-3d4e-4b55-befe-6bc96cfd989f", poster: "/classes/creative-life-documented/poster-l04.jpg", caption: "Putting the scrap back in scrapbooking. 4 minutes.", mp4: "480p" },
    body: [],
    sections: [
      { p: "If you've ever had product envy and used that as an excuse not to get making, this chapter is for you. We reveal why the right mindset is more important than the right supplies when it comes to getting creative, and how this kind of thinking can make the whole world your canvas! Jump in by watching the video and then be sure to download the workbook for more projects and some fun assignments for this week." },
      { p: "xo," },
      { p: "Amy and Jamie" },
    ],
    files: [booklet(4)],
  },
  {
    day: 5,
    title: "The big picture",
    demo: { id: "27ef7560-2f12-48bf-a559-2e0d8252c60a", poster: "/classes/creative-life-documented/poster-l05.jpg", caption: "The big picture. 5 minutes.", mp4: "480p" },
    body: [],
    sections: [
      { p: "Care to guess how many photos Amy has on her phone? Or how many photos she can get onto a single planner spread? Or how Jamie does her multi photo layouts without making them feel cluttered? These answers and more featured in this week's chapter on the Big Picture." },
      { p: "Are you ready to get those photos off your phone and into the real world in fun and creative ways. Watch the video and then download the workbook to get started!" },
    ],
    files: [booklet(5)],
  },
]
