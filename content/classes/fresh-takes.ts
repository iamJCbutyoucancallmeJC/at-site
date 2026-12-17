// Lessons for "Fresh Takes on Traveler's Notebooks" (t2496), a self-paced library
// class moved over from Kajabi (course 521251, 375 members on 10/27) for its past
// students. Same shape as Brush Lettering (t2495).
//
// Source: the 10/27 Kajabi archive (kajabi-course-archive-2026-10-27.md): lesson
// text from kajabi-lessons-2026-10-27.json (productId 521251), all 21 lessons in
// Kajabi's outline order, one lesson each; videos from the Wistia HD renditions in
// video-manifest.json; the seven printables from the archive's fresh-takes-tn/files
// folder in Linslow Drive; the sketches and process photos from Kajabi's image CDN
// (pulled 2026-12-16, resized to 1400px, in public/classes/fresh-takes/, named
// l<lesson>-<n>.jpg in the order they sat in the lesson).
//
// Amy's text is kept word for word and in her order. The changes, all of them here:
//   1. Titles: Kajabi's "Lesson 1:" prefixes repeat in every module, so the module
//      is its own line (ClassDay.module) and the title is the lesson's name in
//      sentence case.
//   2. Kajabi furniture: "in the comments below" is gone (the site has no comments;
//      the Facebook group is still named), and "the sidebar to your right" reads
//      "below", where the downloads are on this page.
//   3. Lesson 12 said "the final video in Module 3"; it is Module 2.
//   4. Links were followed on 2026-12-16. Amazon short links go straight to the
//      product with her own tag (wwwamytangeri-20, as in the originals). Text only,
//      link dropped: Pipsticks, the two OOLY watercolor links and Altenew (their
//      affiliate programs are closed), the Canon Selphy (Amazon 404), her old
//      digishop watercolor page (404), and the Instax Share SP-3 (its short link now
//      lands on the SP-2 product, which the line already links). Her OOLY links
//      (bit.ly/amyooly, bit.ly/oolyfountainpens) still land on ooly.com and stay;
//      whether the AMYOOLY15 code still works was not checked. The old Squarespace
//      blog address for the Harmony Principle post is replaced by the address it
//      redirects to today. Dropped whole: the Cultivating Peace replay
//      (it lives on Kajabi, which is cancelled 12/30) and lesson 20's October 2020
//      Wild University invitation (the link no longer answers).
//   5. The optional course PDF was 154 MB; it is re-saved at 200 dpi (7 MB, 30
//      pages, every page intact) so it downloads on a phone.
//
// Videos: Bunny Stream GUIDs from scripts/bunny-upload.mjs, titled
// "fresh-takes-l01" to "-l20" by lesson number. Audio normalized to -11 LUFS
// integrated like Glimmers and Brush Lettering; picture copied untouched.
//
// Server-only: imported by the gated pages. The printables are served from
// content/classes/fresh-takes/files/ by the gated files route.

import "server-only"
import type { ClassDay, LessonBlock } from "@/content/classes/glimmers"

const amazon = (asin: string) => `https://www.amazon.com/dp/${asin}?tag=wwwamytangeri-20`
const img = (name: string, alt: string): LessonBlock => ({ img: `/classes/fresh-takes/${name}.jpg`, alt })
const FB = "https://www.facebook.com/groups/freshtakescourse"
const M1 = "Module 1: Introduction to Traveler's Notebooks"
const M2 = "Module 2: Traveler's Notebook Techniques"
const M3 = "Module 3: Even More Traveler's Notebook Techniques"
const WRAP = "Wrapping Things Up"

export const FRESH_TAKES_LESSONS: ClassDay[] = [
  {
    day: 1,
    module: "Welcome",
    title: "Welcome to Fresh Takes on Traveler's Notebooks: a creative memory keeping course",
    demo: { id: "9b3b69e2-e243-4ad5-bbc8-1fdc79e361c1", poster: "/classes/fresh-takes/poster-l01.jpg", caption: "Welcome. 3 minutes." },
    body: [],
    sections: [
      { p: "Welcome to the course! I'm so excited to have you here!" },
      { p: `If you haven't already, please make sure to join the private Facebook community for course members. Request access [here](${FB}).` },
      { p: "Please take some time to introduce yourself in the Facebook group." },
      { p: "If you have any questions, leave them in the Facebook group." },
    ],
  },
  {
    day: 2,
    module: "Welcome",
    title: "About your instructor: Amy Tangerine",
    body: [],
    sections: [
      { p: "I'm a paper crafter, memory-keeper and proud mama who got her start in the fashion industry in Atlanta. Since 2001, I've run my own business, embraced bright rainbow colors in everything from clothing to my own little studio, and created whimsical designs along the way. Embracing the opportunity to partner with incredible companies like Disney, Avery and American Crafts has taught me how important it is to infuse positivity into everything. My design collaborations have taken me onto every continent (except Antarctica) to teach creative workshops." },
      { p: "My platforms include YouTube, Instagram, and most recently a 5-star-rated podcast on iTunes, Craft A Life You Love. In 2017, I self-published a book of the same name that hit #1 in two categories on Amazon and was picked up by Abrams in 2018 and released as an updated and expanded color version." },
      { p: "A recovering workaholic, my days are filled with everything from hand lettering in bright watercolor paints, seeing the world through the eyes of my incredible son, and toggling between having wanderlust and being a homebody with my husband and our little family." },
      { p: "One of my favorite roles is encouraging others to go wholeheartedly after their dreams." },
    ],
  },
  {
    day: 3,
    module: "Welcome",
    title: "Course PDF (optional)",
    body: [],
    sections: [
      { p: "If you prefer to have a PDF with the printables and sketches in one spot, download and print this optional course PDF (below). All the content in the PDF is also in the course." },
      { p: "Please note all links to products are in the course itself." },
      { p: "Sketches and process photos are at the end of each module." },
    ],
    files: [{ name: "fresh-takes-course.pdf", label: "Download the course PDF (30 pages)" }],
  },
  {
    day: 4,
    module: M1,
    title: "The basics of traveler's notebooks",
    demo: { id: "4947628f-e1cb-45ce-995b-37ffb29b646e", poster: "/classes/fresh-takes/poster-l04.jpg", caption: "The basics of traveler's notebooks. 4 minutes." },
    body: [],
    sections: [
      { p: "Be sure to watch the video above. In summary:" },
      { p: "Traveler's Notebooks are small, rectangular inserts. They are a wonderfully compact way of documenting and recording whatever you would like, as well as a perfect-sized canvas for trying new ideas and techniques." },
      { h: "Size" },
      { p: "This refill for the regular (standard) size Traveler's Notebook measures 11cm x 21cm (which is approximately 4.33in x 8.25in). This is my preferred size and what you'll be seeing throughout the workshop." },
      {
        label: "Some ideas for documenting in your traveler's notebooks",
        list: [
          "Love lists",
          "Happy moments",
          "Big milestones",
          "Vacations",
          "Daily doings",
          "Lists of any kind",
          "Currents - what is happening right now",
          "Free writing",
          "Testing supplies",
          "Colorful experiments",
          "Trying new techniques",
          "Small and big Moments in time you want to remember and cherish",
          "Things that make you happy",
          "And the list goes on!",
        ],
      },
      { p: "What will you create?" },
    ],
  },
  {
    day: 5,
    module: M1,
    title: "Why it's important to create and preserve memories",
    demo: { id: "46f72db8-d958-4d97-b8aa-0cf52ed53328", poster: "/classes/fresh-takes/poster-l05.jpg", caption: "Why it's important to create and preserve memories. 6 minutes." },
    body: [],
    sections: [
      { p: "Be sure to watch the video above. In summary:" },
      { p: "Living with intention and expressing ourselves creatively is essential to wellbeing and happiness. Think about the reasons you are a modern day memory keeper." },
      { p: "What is your why? Why do you create? How does it make you feel?" },
      { p: "Remember that you have been granted permission to be creative." },
      { p: `Feel free to handwrite, print out or modify this "permission slip" in the first pages of your notebook. And don't forget to share a picture in the [Facebook group](${FB})!` },
      { quote: "While I know that life isn't always a picnic in the park, I do believe that our stories deserve to be documented and shared. We can choose to plan a wonderful experience, packing our basket with ingredients for joy, positivity and grace. Hoping for the best and understanding that our thoughts shape our feelings, which lead to the actions we take, ultimately creating our results. The blankets we lay out can be soft and comforting. The happiness and joy you experience in this beautiful journey depends on the quality of your thoughts and your words. Permission granted to fully enjoy the wholeness of feeling both the sunshine on our faces and raindrops on our skin. Celebrate, cherish, record and remember. Memories are timeless treasures of the heart. My basket, along with these pages are full of light, love, happiness and hope." },
    ],
  },
  {
    day: 6,
    module: M1,
    title: "Supplies for documenting in traveler's notebooks",
    demo: { id: "96007cc0-18b5-47f7-9232-691ac8aa9977", poster: "/classes/fresh-takes/poster-l06.jpg", caption: "Supplies for documenting in traveler's notebooks. 8 minutes." },
    body: [],
    sections: [
      { p: "Make sure to watch the video above. I go over the kit supplies as well as the supplies I recommend and I show you how you can easily create a traveler's notebook spread with just five supplies. Don't forget to download the printable below." },
      { p: "And remember that it's okay to use the supplies you have; less is often more!" },
      { p: "If you ordered a bundle that included a traveler's notebook kit, you should have received:" },
      {
        list: [
          "One (1) Traveler's Notebook",
          "Picnic in the Park Envelope Stickers",
          "Picnic in the Park Mini Puffy Stickers",
          "Picnic in the Park Glitter Stickers",
          "You Are My Happy 12 x 12 Scrapbook Sheet",
          "Exclusive Craft A Life You Love Pin (only available through AmyTangerine.com)",
        ],
      },
      { p: "If you ordered Bundle B, you would have also received the Stay Sweet Travel Watercolor Set." },
      {
        label: "Basic supplies",
        list: [
          "Traveler's notebook or journal or your choice",
          `Favorite pens or markers - I love [OOLY](https://bit.ly/amyooly) markers (save 15% with code AMYOOLY15) or my tried and true - [Tombow Fudenosuke Pens](${amazon("B01M71S9DU")}) and [Tombow Markers](${amazon("B00135HSI8")})`,
          `I am using [an Amy Tangerine pen from this pack](${amazon("B07V43F5QT")}) in my notebook.`,
          "Printed photos",
          "Magazine cutouts, newspaper clippings, receipts, brochures, packaging, etc.",
        ],
      },
      {
        label: "Additional supplies I recommend",
        list: [
          "Washi tape",
          "Stickers (I love my monthly sticker subscription with Pipsticks! Use code AMYTAN15 for 15% off)",
          "Patterned paper",
          "Stamps",
          "Die cuts",
          "Watercolors",
          "Paints",
        ],
      },
      { h: "Essential supplies for taking on a trip" },
      img("l06-01", "Amy's travel kit laid out: notebook, pens, tape runner, scissors, stamps, watercolors and printer"),
      {
        list: [
          "Traveler's notebook",
          `Tape runner - I love this [Tombow one](${amazon("B000XAHF7S")}) (it's [refillable](${amazon("B002UCPBVY")}))`,
          "Travel scissors (Portable Pen-Style ones)",
          `A couple favorite pens - [Tombow Fudenosuke](${amazon("B01M71S9DU")}) fine tip and brush pens`,
          `Colorful pens ([Le Pen set](${amazon("B08BNR9QX2")}))`,
          "Ranger Archival Ink in black",
          "Stamps",
          "Stay Sweet Travel Watercolor Set",
          "Sticker books",
          `Portable printer - [Instax Share SP-2](${amazon("B076DRQ5XB")}) and Instax Share SP-3 and film`,
          "Washi tape (wrap them around a card if you don't want to pack the rolls)",
          "A pouch to hold them all",
        ],
      },
      { p: `My pocket printer: [Instax Share SP-2](${amazon("B076DRQ5XB")}) and Instax Share SP-3` },
      { p: "In my studio: [DreamBox by Create Room](https://bit.ly/createroom) - $100 off furniture when you use code AMYTANGERINE" },
      { p: "[Paper Organizer](https://bit.ly/2WInDCj) by Create Room" },
      { h: "Sketch for 5 Supply Challenge" },
      img("l06-02", "Amy's finished 5 Supply Challenge spread"),
      img("l06-03", "Sketch: Seize the Moment"),
      { p: `Share your spread in the [Facebook group](${FB})!` },
    ],
    files: [{ name: "module-1-lesson-3-printable.pdf", label: "Download the printable (PDF)" }],
  },
  {
    day: 7,
    module: M1,
    title: "Mindset and \"mistakes\"",
    demo: { id: "dcba4496-0cf6-4164-acba-0780ff07c596", poster: "/classes/fresh-takes/poster-l07.jpg", caption: "Mindset and \"mistakes\". 4 minutes." },
    body: [],
    sections: [
      { p: "This is the last video in Module 1." },
      {
        label: "Positive affirmations to overcome perfectionism and fear of making mistakes",
        list: [
          "Done is better than perfect.",
          "Give yourself grace.",
          "Let go of perfection!",
          "The master has failed more times than the beginner has even tried. (Downloadable print below.)",
        ],
      },
      {
        label: "Tips for fixing \"mistakes\"",
        list: [
          "Cover it up with some patterned paper, stickers or washi.",
          "Don't glue anything down right away; wait until you have finalized the look of your layout. Don't use too much adhesive so you can tuck things under other elements.",
          "If you're working with a white background, use whiteout tape.",
          "Doodle or draw a pattern over the mistake.",
          "Give yourself grace and leave the mistake!",
        ],
      },
      { h: "Share with us" },
      { p: `What are your best tips and tricks for dealing with getting into the right mindset around so-called "mistakes?" Please share them in the [Facebook group](${FB})!` },
    ],
    files: [
      { name: "note-to-self.pdf", label: "Download the print (PDF)" },
      { name: "note-to-self.jpg", label: "Download the print (JPG)" },
    ],
  },
  {
    day: 8,
    module: M1,
    title: "Module 1 sketches",
    body: [],
    sections: [
      { p: "Here are some sketches that you can refer to. Use them as a guide or as a jumping off point for your own layouts!" },
      { h: "5 Supply Challenge" },
      img("l08-01", "Amy's finished 5 Supply Challenge spread"),
      img("l08-02", "Sketch: Seize the Moment"),
      { h: "Make A Splash" },
      img("l08-03", "Amy's finished Make A Splash spread"),
      img("l08-04", "Sketch: Make a Splash"),
      { h: "On the Plane" },
      img("l08-05", "Amy's finished On the Plane spread"),
      img("l08-06", "Sketch: On the Plane, Maui"),
    ],
  },
  {
    day: 9,
    module: M2,
    title: "Using memorabilia in your traveler's notebooks",
    demo: { id: "6f686e56-5382-49c1-bfe4-cca27f547439", poster: "/classes/fresh-takes/poster-l09.jpg", caption: "Using memorabilia in your traveler's notebooks. 6 minutes." },
    body: [],
    sections: [
      { p: "Be sure to watch the video above. In summary:" },
      { p: "Incorporating memorabilia can be a creative and inexpensive way to document memories in your traveler's notebooks!" },
      { p: "Download the printable for you to use throughout your layouts." },
      { p: "The possibilities are endless, but here is a list to get you started:" },
      {
        list: [
          "newspaper clippings",
          "magazine cut outs",
          "ticket stubs",
          "boarding passes",
          "menus",
          "business cards",
          "receipts",
          "packaging",
          "brochures",
          "maps",
          "scrap pieces of paper",
          "labels",
          "postage stamps",
          "clothing tags",
          "kids' artwork",
          "food labels and wrappers",
        ],
      },
      {
        label: "Tips for using memorabilia in your layouts",
        list: [
          "Layer larger pieces as backgrounds like a menu or a map",
          "Cut out phrases and headlines to use as titles",
          "Use some washi tape to create a \"flap\" with to cover up journaling",
          "Don't be afraid to go bold and cover an entire page with ticket stubs or receipts",
          "But even a subtlety placed cut out can add just the right touch to your spread",
        ],
      },
      { p: "What have you gleaned as being positive during this time? Have you spent more time on things you love? Have you gotten to relax a little bit more at home? Have you worked on little projects that perhaps you've put off?" },
      { p: `Share your thoughts in the [Facebook group](${FB}). Don't forget to share your finished spreads and if you're on social, use #amytangerine.` },
      { h: "Sketch" },
      img("l09-01", "Amy's finished memorabilia spread"),
      img("l09-02", "Sketch: memorabilia layout"),
    ],
    files: [{ name: "module-2-printable.pdf", label: "Download the printable (PDF)" }],
  },
  {
    day: 10,
    module: M2,
    title: "Incorporating photos",
    demo: { id: "f5c54832-96a1-48e4-8a99-5a2b929c48f8", poster: "/classes/fresh-takes/poster-l10.jpg", caption: "Incorporating photos. 6 minutes." },
    body: [],
    sections: [
      { p: "Watch the video above to learn about using photos in your traveler's notebooks. In summary:" },
      { p: "I encourage you to try and make photos the main highlight of your pages. Sometimes a really wonderful photo can tell the full story." },
      { p: "Choose photos that spark an emotion you'd like to carry with you." },
      { p: "Get in front of the camera and print and use pictures of yourself in your spreads." },
      {
        label: "Where I print my photos online",
        list: [
          "[Snapfish](https://www.snapfish.com/home)",
          "[Persnickety Prints](https://www.persnicketyprints.com/)",
          "[Persnickety Box](https://www.persnicketybox.com/) (monthly subscription service)",
        ],
      },
      { label: "My photo printer at home", list: ["Canon Selphy CP1300"] },
      { label: "Pocket printer I use on the go", list: [`[Instax Share SP-2](${amazon("B076DRQ5XB")}) and Instax Share SP-3`] },
      { label: "Photo collage app", list: ["[PicFrame App](https://apps.apple.com/us/app/picframe/id433398108) (for combining photos on a 4x6)"] },
      { p: `Feel free to share other photo printing sources that you have found to work for you in the [FB group](${FB}).` },
      { label: "Pen I use to write on photos", list: [`[Zebra Permanent Markers](${amazon("B003M6AICY")})`] },
      { h: "Sketch" },
      img("l10-01", "Amy's finished photo spread"),
      img("l10-02", "Sketch: photos layout"),
    ],
  },
  {
    day: 11,
    module: M2,
    title: "Embellishing your TNs",
    demo: { id: "757d4c82-a60b-4d92-8e7a-c13a4812e090", poster: "/classes/fresh-takes/poster-l11.jpg", caption: "Embellishing your TNs. 7 minutes." },
    body: [],
    sections: [
      {
        label: "Tips for using embellishments in your traveler's notebooks",
        list: [
          "It's okay not to have a lot of embellishments; less is often more",
          "Add puffy, textured or bulky embellishments after journaling or stamping when your layout is almost complete",
          "Coordinate embellishments with colors in your photos",
          "Pick 2 or 3 of your favorite colors",
          "Try black, white and neutral embellishments",
          "Consider a mix of everything you love",
          "Try rainbow colors",
          "Place your embellishments in a visual triangle",
          "Cluster your embellishments such as three strips of washi or a group of stickers",
          "Using an odd number of embellishments gives more visual interest than an even number",
          "Use envelope stickers to hide your journaling and keep the focus on colors and patterns",
          "Remember that \"rules\" are just suggestions. Do what feels good and appeals to you!",
        ],
      },
      { p: "Pipsticks Monthly Sticker Subscription - Use code AMYTAN15 for 15% off" },
      { p: `Don't forget to share your finished layouts in the [Facebook Group](${FB}) and if you share on social, make sure to use #amytangerine!` },
      { h: "Process photos" },
      img("l11-01", "Process photo: embellishing a spread, step 1"),
      img("l11-02", "Process photo: embellishing a spread, step 2"),
      img("l11-03", "Process photo: embellishing a spread, step 3"),
      img("l11-04", "Process photo: embellishing a spread, step 4"),
      img("l11-05", "Process photo: embellishing a spread, step 5"),
      { h: "Sketch" },
      img("l11-06", "Sketch: embellishments layout"),
    ],
  },
  {
    day: 12,
    module: M2,
    title: "Journaling and lettering",
    demo: { id: "44ef9a89-368d-4722-bd89-6f87f932dfbc", poster: "/classes/fresh-takes/poster-l12.jpg", caption: "Journaling and lettering. 6 minutes." },
    body: [],
    sections: [
      { p: "This is the final video in Module 2. In summary:" },
      { p: "Your stories matter!" },
      { p: "There are so many ways to journal that aren't necessarily sentences and paragraphs." },
      { p: "Although you can spill your heart into your journaling in your traveler's notebook, it's not necessarily required." },
      { p: "Remember, even if you don't love your handwriting, if you feel like you want to improve it, practice makes better." },
      {
        label: "Journaling ideas",
        list: [
          "Sentences & paragraphs",
          "Writing lists",
          "Bullet point observations",
          "\"Things I want to remember\"",
          "Answering who what when where and why",
          "Quotes from books, newspapers, social media, movies",
          "Snippets of conversation I want to remember",
          "Funny or sweet things your kids said",
          "Song lyrics",
          "Lines of poetry",
          "Taking notes",
          "Lists of positive words and affirmations",
        ],
      },
      {
        label: "Pens I love",
        list: [
          `[Pilot G-2 .5](${amazon("B00006JNJ8")}) - for everyday use`,
          "[OOLY Fountain Pens](https://bit.ly/oolyfountainpens) - great for beginners (use code AMYOOLY15 for a 15% discount)",
        ],
      },
      { p: "What are your favorite ways to record? Are you a list maker? Don't worry too much about grammar and punctuation if you're just flowing with it. If you are a perfectionist or a recovering one, perhaps just focus on getting things down on paper as a first step. If you have to draft it out somewhere else and transfer it to your TN, that's fine too. Remember, sometimes just a collection of positive words is enough to add joy and brighten your day." },
      { h: "Sketch" },
      img("l12-01", "Amy's finished journaling spread"),
      img("l12-02", "Sketch: journaling layout"),
    ],
  },
  {
    day: 13,
    module: M2,
    title: "Module 2 sketches",
    body: [],
    sections: [
      { p: `Use these sketches as inspiration for your traveler's notebook layouts. Don't forget to share your finished spreads in the [Facebook group](${FB})! And if you share on Instagram be sure to use #amytangerine!` },
      { h: "Lesson 1: Incorporating Memorabilia" },
      img("l13-01", "Amy's finished memorabilia spread"),
      img("l13-02", "Sketch: memorabilia layout"),
      { h: "Lesson 2: Using Photos" },
      img("l13-03", "Amy's finished photo spread"),
      img("l13-04", "Sketch: photos layout"),
      { h: "Lesson 3: Embellishments" },
      img("l13-05", "Amy's finished embellished spread"),
      img("l13-06", "Sketch: embellishments layout"),
      { h: "Lesson 4: Journaling and Lettering" },
      img("l13-07", "Amy's finished journaling spread"),
      img("l13-08", "Sketch: journaling layout"),
    ],
  },
  {
    day: 14,
    module: M3,
    title: "Using watercolors in your traveler's notebook",
    demo: { id: "4420e4b4-fa5c-466e-80ce-aa997d3e3d30", poster: "/classes/fresh-takes/poster-l14.jpg", caption: "Using watercolors in your traveler's notebook. 11 minutes." },
    body: [],
    sections: [
      { p: "This lesson is all about using watercolors in your TNs! Make sure you watch the video above. In summary:" },
      { p: "Give yourself grace, especially when you're trying a new technique." },
      { p: "Enjoy the art of play." },
      { p: "Don't worry about being perfect because the watercolor splotches will serve as a background. Play around with making watercolor marks on the page." },
      { p: "The less water you use, the less crinkly or warped your paper will get. Play around until you get the right ratio of water to paint." },
      { p: "Have a paper towel on hand to dab your brush if you get too much water on it." },
      { p: "Stay away from mixing too many colors on your brush without rinsing out your brush. The colors can get muddy." },
      { p: "Use your brush to make shapes and see what you come up with!" },
      { p: "Use a heat tool to speed up the drying." },
      { p: "Play with watercolors, experiment and use the brushes you have!" },
      {
        label: "My favorite watercolor sets",
        list: [
          "Ooly Watercolor Paint Pods and Ooly Neon Watercolor Set - (save 15% with code AMYOOLY15)",
          "My Travel Watercolor Set with American Crafts (included with Bundle B kits)",
          "Altenew Watercolor 36 Pan Set",
        ],
      },
      { h: "Sketch" },
      img("l14-01", "Amy's finished spread: The Love List"),
      img("l14-02", "Sketch: The Love List"),
      { p: `Don't forget to share your finished layouts in the [Facebook group](${FB})!` },
    ],
  },
  {
    day: 15,
    module: M3,
    title: "Documenting adventures in your TN, part 1 (favorite complete album flip through)",
    demo: { id: "639506eb-b87f-444e-9ef2-991db4096b81", poster: "/classes/fresh-takes/poster-l15.jpg", caption: "Documenting adventures, part 1. 17 minutes." },
    body: [],
    sections: [
      { p: "Part 1 of Lesson 2 is a flip through of one of my favorite traveler's notebooks documenting out family vacation to Italy." },
      { p: "Here are some tips for documenting a trip:" },
      { p: "Use a mini binder to hold your traveler's notebook and any embellishments and memorabilia you collect during your trip." },
      { p: "Dedicate at least 10 minutes a day during your trip to create in your TN whether it's on the plane or during downtime." },
      { p: "Bring your essentials in a pouch - pocket printer, adhesive, scissors, pens, stickers, washi tape, etc." },
      { p: "Document the little details - such as your packing list! You might think you may remember it, but often won't." },
      { p: "Create an ABC list of your trip that you can go back and fill in later." },
      { p: "Write a list of things you want to remember instead of traditional journaling." },
      { p: "Include your memorabilia - boarding passes, ticket stubs, business cards, labels, baggage tags, menus, napkins!" },
      { p: "Let other family members or friends on the trip contribute to your TN." },
      { p: "Take a tri-fold brochure and glue the back on a page in your TN. You can fold it open to view the information!" },
      { p: "Use washi tape to make flaps with larger pieces of memorabilia." },
      { p: "It's okay to go back and fill in blank spaces when you get home or to just leave them blank." },
      { label: "Binder", list: [`[Avery Mini Binder](${amazon("B00466DTE8")})`] },
      {
        label: "Italy travel vlogs",
        list: [
          "[Part 1](https://www.youtube.com/watch?v=uHAxzlOKnTM)",
          "[Part 2](https://www.youtube.com/watch?v=P9AdniCIoSg)",
          "[Part 3](https://www.youtube.com/watch?v=ULn8B93Fvfg)",
        ],
      },
      { h: "Sketches" },
      img("l15-01", "Amy's finished spread: Il Pirata"),
      img("l15-02", "Sketch: Il Pirata"),
      img("l15-03", "Amy's finished spread: Make a Splash"),
      img("l15-04", "Sketch: Make a Splash"),
      img("l15-05", "Amy's finished spread: Room 207"),
      img("l15-06", "Sketch: Room 207"),
      { p: `Don't forget to share your spreads in the [Facebook group](${FB})!` },
    ],
  },
  {
    day: 16,
    module: M3,
    title: "Documenting adventures in your TN, part 2",
    demo: { id: "6caae964-4598-4da8-812e-a407c7e7e054", poster: "/classes/fresh-takes/poster-l16.jpg", caption: "Documenting adventures, part 2. 14 minutes." },
    body: [],
    sections: [
      { p: "This second part of Lesson 2 on documenting adventures in your traveler's notebooks." },
      { p: "Although many of us can't do much traveling at the moment, it doesn't mean we can't have adventures right where we are. This can be as simple as going to the beach or the park or taking a walk around the neighborhood. If you're able to, plan a short road trip or stay-cation." },
      { p: "My Traveler Watercolor Set is perfect for taking on the go." },
      { p: "One of my favorite techniques is using watercolor \"puddles\" and a straw to create watercolor splotches on my layouts!" },
      { p: "You don't have to document chronologically or have a \"theme\" for your TN. It's okay to keep pages from one trip or adventure together, but it's also okay to spread them out." },
      { p: "For an interesting effect, cut your photo into two and glue them in the middle of your spread where the seam is. Repeat with any other elements - like one of the printable phrases or a sticker." },
      { p: "To keep multiple spreads more cohesive, consider incorporating similar elements - such as cutting photos or using similar embellishments." },
      { p: `What will you be documenting - recent travels, past travels or maybe a little adventure right where you're at? Share with us in the [Facebook group](${FB})!` },
      { h: "Process photos and sketches" },
      img("l16-01", "Process photo: an adventure spread, step 1"),
      img("l16-02", "Process photo: an adventure spread, step 2"),
      img("l16-03", "Process photo: an adventure spread, step 3"),
      img("l16-04", "Process photo: an adventure spread, step 4"),
      img("l16-05", "Amy's finished spread: Change of Scenery"),
      img("l16-06", "Sketch: Change of Scenery"),
      img("l16-07", "Amy's finished spread: The World Needs Wellness"),
      img("l16-08", "Sketch: The World Needs Wellness"),
    ],
  },
  {
    day: 17,
    module: M3,
    title: "Self-care, personal development and self exploration",
    demo: { id: "49a66efb-006c-4b2c-a665-9e2422d9f23c", poster: "/classes/fresh-takes/poster-l17.jpg", caption: "Self-care, personal development and self exploration. 12 minutes." },
    body: [],
    sections: [
      { p: "This final lesson is on using your traveler's notebook for self-care, personal development and self exploration." },
      { p: "Use your feelings of sadness, happiness, or whatever - fill in the black - as a direct reflection to shift your mindset and perceptions from fear to love." },
      { p: "Grow through what you go through." },
      {
        label: "HARMONY principle",
        list: [
          "H - Happiness - What makes you happy? Head in this direction",
          "A - Align with your values",
          "R - Redirect if necessary (it's okay to change course)",
          "M - Money - Know your worth",
          "O - Original - Be uniquely true",
          "N - No - Know when to say \"no\"",
          "You - It's all up to you; you have the power to craft a life you love",
        ],
      },
      { p: "Ask yourself - \"How do I want to feel? What do I want to invite more of in my life?\" Dive deeper and write your thoughts down!" },
      { p: "Fill a page with positive words that come to mind. Repeat this exercise as many times as you want." },
      { p: "The journey of self-reflection is essential." },
      { p: "Don't forget to download the printables. (Located below.)" },
      {
        label: "Links",
        list: [
          "[SONG - On Cloud Nine](https://us.audionetwork.com/browse/m/track/on-cloud-nine_134487)",
          "Journaling printed from this [Instagram caption](https://www.instagram.com/p/CD4l4VIJmlS/)",
          "[Harmony Principle blogpost](https://www.amytangerine.com/blog/fiercely-fearless-with-olay)",
        ],
      },
      { h: "Process photos and sketches" },
      img("l17-01", "Amy's finished spread: 23 Weeks"),
      img("l17-02", "Sketch: 23 Weeks"),
      img("l17-03", "Process photo: a self-care spread"),
      img("l17-04", "Process photo: a self-care spread"),
      img("l17-05", "Process photo: a self-care spread"),
      img("l17-06", "Process photo: a self-care spread"),
    ],
    files: [
      { name: "cultivate-peace-harmony.pdf", label: "Download Cultivate Peace and Harmony (PDF)" },
      { name: "printable-quotes.pdf", label: "Download the printable quotes (PDF)" },
    ],
  },
  {
    day: 18,
    module: M3,
    title: "Module 3 sketches",
    body: [],
    sections: [
      { p: "Use these sketches as inspiration for your layouts!" },
      { h: "Lesson 1" },
      img("l18-01", "Amy's finished spread: The Love List"),
      img("l18-02", "Sketch: The Love List"),
      { h: "Lesson 2, part 1" },
      img("l18-03", "Amy's finished spread: Il Pirata"),
      img("l18-04", "Sketch: Il Pirata"),
      img("l18-05", "Amy's finished spread: Make a Splash"),
      img("l18-06", "Sketch: Make a Splash"),
      img("l18-07", "Amy's finished spread: Room 207"),
      img("l18-08", "Sketch: Room 207"),
      { h: "Lesson 2, part 2" },
      img("l18-09", "Amy's finished spread: Change of Scenery"),
      img("l18-10", "Sketch: Change of Scenery"),
      img("l18-11", "Amy's finished spread: The World Needs Wellness"),
      img("l18-12", "Sketch: The World Needs Wellness"),
      { h: "Lesson 3" },
      img("l18-13", "Amy's finished spread: 23 Weeks"),
      img("l18-14", "Sketch: 23 Weeks"),
    ],
  },
  {
    day: 19,
    module: M3,
    title: "Q+A session replay",
    demo: { id: "ecf520bf-7326-4634-980b-25a9a9f60cc1", poster: "/classes/fresh-takes/poster-l19.jpg", caption: "Q+A session replay. 70 minutes." },
    body: [],
  },
  {
    day: 20,
    module: WRAP,
    title: "Traveler's notebook flip through",
    demo: { id: "7b6a6a44-99b5-4ae9-9f9c-55825aa16695", poster: "/classes/fresh-takes/poster-l20.jpg", caption: "Traveler's notebook flip through. 5 minutes." },
    body: [],
    sections: [{ p: "Thanks again for joining in on the fun!" }],
  },
  {
    day: 21,
    module: WRAP,
    title: "Course feedback and survey",
    body: [],
    sections: [
      { p: "Thank you so much for joining me for my first online traveler's notebooks course! I would love it if you could give us some feedback on your thoughts about the course. Please take this anonymous survey here:" },
      { p: "[https://forms.gle/dNeJn7AZ4YZJHf9GA](https://forms.gle/dNeJn7AZ4YZJHf9GA)" },
    ],
  },
]
