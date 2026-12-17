// Lessons for "The Creative Handbook" (t2499), Amy and Jamie Waters' free class,
// moved over from Kajabi (product 3365, 4,431 members on 10/27) so it can be
// given away on amytangerine.com behind the newsletter signup instead of on the
// old course site (kajabi-shutdown-plan.md section 5).
//
// Source: the 10/27 Kajabi archive (kajabi-course-archive-2026-10-27.md): lesson
// text from kajabi-lessons-2026-10-27.json (productId 3365), the five videos from
// the Wistia originals listed in download-list.tsv (byte-checked), the workbook
// (Amy_Tangerines_Handbook.pdf, 14 pages) and the six practice pages from the
// archive's creative-handbook/files folder in Linslow Drive, the lesson photos
// from Kajabi's image CDN.
//
// Amy's text is kept word for word and in her order. The only changes, all here:
//   1. Titles: Kajabi's "Practice 1" to "Practice 5" titles become each practice's
//      own heading (the line Kajabi set above the text), and the workbook unit
//      ("Download the Complete Workbook Here") is "Start here: the workbook".
//   2. Practice 1 dropped its italic note about "a new lesson launching every five
//      days" and its link to the workbook at the old Squarespace address: every
//      lesson is open here, and the workbook is lesson 1.
//   3. Practice 5's "Special Note" keeps its first three sentences. The rest (a
//      20% coupon, HANDBOOKLOVE, for The Creative Life: Documented on the Kajabi
//      site, and "over 8,000 students") is dropped: that class is not sold.
//   4. Three typos fixed: "He'd them immediately" (then), "evernote I completely
//      searchable" (is), "We encouage" (encourage).
//
// Videos: Bunny Stream GUIDs from scripts/bunny-upload.mjs, titled
// "creative-handbook-l02" to "-l06" (lesson numbers). Audio normalized to -11 LUFS
// integrated like the Glimmers and Brush Lettering clips; picture copied untouched
// (1080p).
//
// Server-only: imported by the gated pages. The workbook and practice pages are
// served from content/classes/creative-handbook/files/ by the gated files route.

import "server-only"
import type { ClassDay } from "@/content/classes/glimmers"

const img = (name: string, alt: string) => ({ img: `/classes/creative-handbook/${name}.jpg`, alt })

export const CREATIVE_HANDBOOK_LESSONS: ClassDay[] = [
  {
    day: 1,
    title: "Start here: the workbook",
    body: [],
    sections: [
      { p: "Each chapter has the individual pages ready for download, but if you prefer to download the book as a single PDF feel free to select the download button." },
      { p: "The class is self paced, but we suggest tackling 1 to 2 chapters a week. Share your work using #amytangerinehandbook." },
      { p: "What are you waiting for, jump into Practice 1 and get those creative juices flowing!" },
      { p: "xo," },
      { p: "Amy" },
    ],
    files: [{ name: "creative-handbook-workbook.pdf", label: "Download the workbook (PDF, 14 pages)" }],
  },
  {
    day: 2,
    title: "Look for the little blue sock",
    module: "Practice 1",
    demo: { id: "37ccdf8b-fd25-4de2-b948-93fdc470d6e9", caption: "Practice 1. About two and a half minutes." },
    body: [],
    sections: [
      { h: "Or, why starting something on the side often leads to unexpected breakthroughs" },
      { p: "A few weeks ago while looking for one of Jack's little blue socks I came across an old lens cap that I'd long since written off as lost. When I found it, I let out a little shriek of joy that surprised Jack and me. I had invested hours, dare I say days, looking for this cap. It became an irrational obsession, me against the house elves who steal things like lens caps, socks (but only one at a time) and car keys. Do they do this to drive us crazy, or to keep us off balance? Or maybe, just to keep us humble. After days of fruitless searching, I begrudgingly made peace with the fact I'd never see that lens cap again. And then I forgot all about it." },
      { p: "And just like that, while looking for that little blue sock, the lens cap came back to me, and with it a wave joy and euphoria. What was lost was now found, halleluiah, all was right in the world again! Anyone who has ever found something in such a manner will understand the feeling I have described." },
      { p: "Of course, it's not just keys or socks or lens caps that we lose. Sometimes we lose our creative mojo. Maybe stealing that cap was actually a gift the elves were giving me. Insight. I had looked in all the conventional places I expected to find a lens cap, but the answer lay elsewhere. Finding solutions to most creative problems requires that we find insight and perspective outside conventional thinking- we must look where we would not think to look to find our answer. And in those instances, the best thing to do is to let go. Let our mind go elsewhere. Let the problem gestate quietly in the background. Simply, step aside." },
      { p: "When stuck for answers or in need of a creative breakthrough, I practice what Raphael DiLuzio and other \u201Ccreativity experts\u201D calls divergent thinking. Among the most effective activities which promote divergent thinking for me is starting a side project where I create work completely unrelated to the core project or question that I'm wrestling with. With my mind fully occupied on something else, new perspectives and ideas begin to emerge unexpectedly. Just like that little lens cap. A seed of an idea. A new approach. Or maybe a full blown solution." },
      { p: "So dear reader, here is your side project, a handbook of practices and prompts I've developed over the years to help generate ideas, find answers, and get those creative juices flowing. Keep it by your bedside or your workspace, read it and then fill it with daily meditations on your creative journey." },
      { p: "Consider this a gift from the elves, to be picked up whenever you feel lost or in need of inspiration. I hope it will help you find your way, or your way back, to your best creative life." },
      img("p1-amy-and-jamie", "Amy and Jamie"),
    ],
    files: [{ name: "practice-1-name.jpg", label: "Practice 1 page (JPG, to print)" }],
  },
  {
    day: 3,
    title: "Rise and shine",
    module: "Practice 2",
    demo: { id: "a2c5fa64-595f-4c67-bc44-7f4f494667b5", caption: "Practice 2. About three minutes." },
    body: [],
    sections: [
      { h: "Or, take the wheel" },
      { p: "Anticipation is often the sweetest part of a journey. Before I depart, I research my vacations with vigor. I pour over pictures on instagram, I research restaurants, I meticulously read over every airbnb review looking for just the right spot to stay. I pack, and then repack. What I can't imagine is going through all that work and then not going on the trip itself." },
      { p: "But isn't that how too many of us are living out our creative lives, consuming without getting anywhere? Facebook, Youtube, Instagram, Google, the library (am I the only one that still goes to the library?), each is a wonderful resource in the right context, but far too often, they become dead ends. I call this state of getting sucked into research and inspiration \u201CConsumption Junction,\u201D a crowded market square that leaves us feeling overwhelmed, or even worse, in despair. So how do we get out of consumption junction?" },
      { p: "Of all the practices I've experimented with, the best solution I've found is to keep a morning journal and write in it AS SOON AS I WAKE UP. As in, BEFORE I CHECK MY EMAILS, OR LOOK AT INSTAGRAM or FACEBOOK. I keep my journal right next to my bed and to get the juices flowing I start by following the same three prompts:" },
      {
        ordered: true,
        list: [
          "I free form (write/sketch/draw) for at least 10 minutes. Sometimes I write about that night's dream, sometimes I draw, sometimes I do both. I never edit this or worry about making sense. It's about the process, being open to whatever comes to me. I do this every day without fail.",
          "I commit to a very specific healthy choice I'm going to make that day.",
          "I write down the top priority for the day.",
        ],
      },
      { p: "Why write in the morning? I have discovered that I am at my most creative right when I wake up, when I'm still tired and fuzzy. Creative work often requires us to make new connections and be open to new ideas, and research shows that when we are tired our brains aren't as efficient at remembering connections between ideas and concepts so we're actually more open to breakthroughs. Pablo Picasso used to nap with a silver tray on his lap and a spoon in his hand. When sleep came his hand would drop and the spoon would rattle against the tray, jarring him awake. He'd then immediately get to painting. Fortunately, we don't all need to be so fanatical, but by investing time in a morning journal as soon as we wake up, we're clearing our minds from the night's thoughts and we're opening ourselves to new connections as the brain wakes up. Once I've finished my free write or sketching, I'll then write two promises to myself. The first is a healthy choice I'm going to make that day, the second is the priority task for that day. In this way I'm declaring to myself that I am here to make, and make stuff happen. And I am in charge of my day." },
      img("p2-journal", "Amy's morning journal"),
    ],
    files: [{ name: "practice-2.jpg", label: "Practice 2 page (JPG, to print)" }],
  },
  {
    day: 4,
    title: "Look for new trails",
    module: "Practice 3",
    demo: { id: "815994a4-c8ab-4898-b08d-94ba2c42b985", caption: "Practice 3. About two and a half minutes." },
    body: [],
    sections: [
      { h: "Or, curate what you consume" },
      { p: "Ok, so we've talked about the importance of prioritizing creative output over consumption. But we all need a little inspiration now and again, so how can we be more intentional about how we receive inspiration and what we do with it? I've done this by formalizing the process into three steps." },
      { list: ["First I search with intention.", "Then I categorize.", "Then I curate."] },
      { h: "On searching for inspiration, or beware the bookmarks" },
      { p: "Beware that you aren't dipping into the same well too often." },
      { quote: "\u201CEvery individual has the ability to create ideas based on his or her existing patterns of thinking. These patterns follow a route ingrained in our youth as we were being taught to think. But without any provision for variations, ideas eventually stagnate and lose their adaptive advantages.\u201D Michael Michalko, world renowned innovation expert." },
      { p: "This same quote can be applied to our digital lives. Look through your bookmarks, your search history, and your library of books and magazines. Looking at the same artists or even genres for too long can turn inspiration into imitation and will eventually stagnate your own creativity. One of the most critical aspects in our creative work is drawing new connections, so look for inspiration in unexpected places and see if you don't find new ways to see your work, and new approaches to solving your problems. This can all start with a new search. Where are you looking for inspiration? If it's always in the same place, it's time to start mixing things up." },
      { h: "On categorizing" },
      { p: "Here are five great tools to organize your inspiration." },
      { p: "Moodboards: If you only take one of these five tools this is the one to do. When I come across something that really moves me, I rip it out of a magazine or print it out from the internet and stick it on my wall, my moodboard. There's something about having a powerful piece of inspiration in front of my eyes in tangible form, instead of stuck on my computer. And when there's a whole collection of color combos, quotes and photography, it's a place I like to look at and add to often." },
      { p: "Daily Planner: One tool I am going to implement this year is my daily planner. I am excited to jot down my appointments and events of the day, but also thoughts and inspiration. I like the idea of physically writing them down and making it cute at the same time!" },
      { p: "Pinterest: I'm a huge fan of Pinterest. It's a great tool to organize and categorize the things that move you and inspire you to create. As you find new ideas or sources of inspiration, try to organize those ideas into meaningful categories that you can go back to and find with ease." },
      { p: "Evernote: This is a great tool for jotting down ideas, quotes or any other inspiration you come across. I organize my notes by category, and evernote is completely searchable so I know I'll be able to find what I'm looking for with ease." },
      { p: "Good Reads: I find reading to be one of the best ways to find inspiration and to encourage divergent thinking. Whenever someone recommends a book I immediately look the book up, or scan the barcode, and add it to my \u201CTo Read\u201D category within good reads. The app also has a \u201Chave read\u201D category and this allows me to recall what I've read over the past few weeks or months, and gives me a source to go back to if I'm stuck or looking for insights and ideas. I'll often copy favorite passages from books into evernote as well so I can pull them up quickly." },
      { h: "On curating" },
      { p: "It's not enough to simply absorb inspiration, we must DO SOMETHING with it if it is to become anything more than a distraction. Take stock of the articles, or work you've bookmarked as inspiration and curate them into something meaningful. One practice I'm starting this year is keep an \u201CI did it\u201D board on pinterest. (I've linked to this in the footnotes of this book). I'm doing this to find patterns in the work I'm doing, and second to create personal accountability. When my inspired boards are full and my \u201CI did it\u201D board is looking anemic, I know it's time to get back to the work of making stuff, and making stuff happen." },
      img("p3-page", "A page from Practice 3"),
    ],
    files: [{ name: "practice-3.jpg", label: "Practice 3 page (JPG, to print)" }],
  },
  {
    day: 5,
    title: "Feed the right wolf",
    module: "Practice 4",
    demo: { id: "cd3e43b6-54a9-4320-87f3-34616870cb45", caption: "Practice 4. About two minutes." },
    body: [],
    sections: [
      { h: "And then fire the editor" },
      { p: "A dear friend of mine recently shared an old Cherokee legend with me called \u201CThe Two Wolves.\u201D In the legend a grandfather tells his grandson about a fight going on inside all of us, between two wolves. One is evil- he is anger, envy, resentment, inferiority and lies. The other is good- he is joy, peace, love, hope, serenity, humility, goodness and truth. The grandson thinks about this for a minute before asking which wolf will win. The grandfather simply replies, \u201Cthe one you feed.\u201D" },
      { p: "If we are to live our best creative life it is clear which wolf we will need to feed. Listen to the voice inside of you, what is it most often saying? I find that when I'm struggling with starting a project, or stuck on an issue, I'm often in a cycle of feeding the wrong wolf. To counter this, I stop what I'm doing and listen, writing down what that little voice inside me is saying. What am I afraid of, specifically? What lies am I telling myself that are stopping me from moving forward?" },
      { p: "One of the most common lies we tell ourselves is in fact not a lie at all, just a truth told at the wrong time. The lie usually surfaces mid-stream, right when we're getting into the idea stage, and it sounds something like this: \u201CStop, this is terrible. Quit before you embarrass yourself. This isn't original and you are wasting your time.\u201D This is the voice of your internal editor, and she's a wonderful ally at the right time, but that time isn't when you are in the creation stage. In this stage she just gets in the way." },
      { p: "Next time you sense fear or anxiety holding you back creatively, try stepping back and writing down what those fears are in as much specificity as possible. Then cross those fears out and in their place write five positive actions, emotions or truths that you can claim in the place of those fears. This may be a symbolic act, but it is a powerful reminder that we are the master of those wolves and we get to decide who wins." },
      { p: "Once you've identified what is stopping you, it's time to get back to work! Here are five practices I learned from Ideo founder David Kelley to help stop myself from self-editing at the idea stage of any project." },
      {
        ordered: true,
        list: [
          "DEFER judgment - fire the internal editor!",
          "Go to quantity - free form your ideas, write without stopping. Set a timer and don't worry about quality at all. Get your ideas on paper.",
          "Encourage Wild Ideas - see Practice 5 for my favorite way to encourage wild ideas, and that is to create artificial constraints and then run with them.",
          "Build on the ideas of others - focusing exclusively on originality can be overwhelming. Sometimes the best ideas are inversions of existing ideas.",
          "Be visual - The average western first grader spends 50% of time on construction play- powerful way to learn. David Kelley calls this \u201CThinking with your hands.\u201D And so this behavior is all about quickly getting something into the real world, and having your thinking advanced as a result.",
        ],
      },
      img("p4-page", "A page from Practice 4"),
    ],
    files: [{ name: "practice-4.jpg", label: "Practice 4 page (JPG, to print)" }],
  },
  {
    day: 6,
    title: "The power of creative constraints",
    module: "Practice 5",
    demo: { id: "59032de4-2c1c-4c6d-ba6c-c1569b8a255b", caption: "Practice 5. About a minute and a half." },
    body: [],
    sections: [
      { h: "Or, thinking \u2018inside the box\u2019" },
      { p: "Special Note: Congratulations on making it to the final practice! We encourage you to come back to this course again and again, for inspiration, motivation and to get back in gear when you feel flat creatively. Bookmark the site so you won't forget.", small: true },
      { quote: "\u201CThe more constraints one imposes, the more one frees one's self\u2026 the arbitrariness of the constraint serves only to obtain precision of execution.\u201D Poetics of Music: in the form of six lessons By Igor Stravinsky." },
      { p: "Nothing sounds more intimidating to me than being told to think \u201Coutside the box.\u201D I find that I'm at my most creative when I have boundaries to work against, or parameters to work within. When I'm struggling with a creative problem or with creative output in general, I will often try to create artificial constraints as a means to finding a new solution, or to get forward momentum. These include creating boundaries of space, time, material or theme." },
      { p: "If I asked you to write a poem that summed up your life in ten words or less you might break out into a sweat. But what if I gave you a page of text from the New York Times and told you that you needed to write said poem using ten words you find from that page. I bet you could do it. And I bet you'd have fun. That's just what Austin Kleon has done, making a name for himself by using the constraints of an existing page to make his newspaper blackout poems. Creation through subtraction. Give it a try. I want you to pull a page out of a book, newspaper or magazine and paste it onto the blank space below. And then I want you to select ten words from that page to write your own personal manifesto." },
      { p: "Often times at the end of trips, I like to make a simple list of things that happened. This can be done as a group activity where we recall happy moments, places we visited and things we did. I've found the simplest way to go back to basics and make an ABC's list. Since I've put it into practice, we've poured over dozens of these lists, often laughing at details we may have forgotten if we had documented in other ways. Sometimes I will start off knowing that the compiling of words will be done so I prep for it and jot things down as we go. This technique doesn't only have to apply to travels, it can be a creative life exercise as well. Take 5-10 minutes, get into a creative mindset, set a timer if needed, and fill out the ABC's list with inspiring words that come to mind." },
      img("p5-page", "A page from Practice 5"),
    ],
    files: [
      { name: "practice-5.jpg", label: "Practice 5 page (JPG, to print)" },
      { name: "practice-5b.jpg", label: "The ABC's list page (JPG, to print)" },
    ],
  },
]
