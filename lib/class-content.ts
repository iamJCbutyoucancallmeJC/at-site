// Slug -> day content (server-only). One switch so the gated pages stay
// generic; a new class adds a content file and a line here.

import "server-only"
import type { ClassDay } from "@/content/classes/glimmers"
import { GLIMMERS_DAYS, GLIMMERS_CONTAINER, type ContainerCue } from "@/content/classes/glimmers"
import { BRIGHTEST_MONTH_DAYS, BRIGHTEST_MONTH_CONTAINER } from "@/content/classes/brightest-month"

const DAYS_BY_SLUG: Record<string, ClassDay[]> = {
  glimmers: GLIMMERS_DAYS,
  "brightest-month": BRIGHTEST_MONTH_DAYS,
}

export function getClassDays(slug: string): ClassDay[] {
  return DAYS_BY_SLUG[slug] ?? []
}

export function getClassDay(slug: string, n: number): ClassDay | null {
  return getClassDays(slug).find((d) => d.day === n) ?? null
}

// A file is servable only if some day of that class names it. This is the
// allow-list the files route checks before touching the filesystem.
export function isClassFile(slug: string, name: string): boolean {
  return getClassDays(slug).some((d) => d.files?.some((f) => f.name === name))
}

const CONTAINER_BY_SLUG: Record<string, { welcome: ContainerCue[]; walkthrough: ContainerCue[] }> = {
  glimmers: GLIMMERS_CONTAINER,
  "brightest-month": BRIGHTEST_MONTH_CONTAINER,
}

export function getContainerCues(slug: string, which: "welcome" | "walkthrough"): ContainerCue[] {
  return CONTAINER_BY_SLUG[slug]?.[which] ?? []
}

// "How the class works", in words, for a class with no walkthrough video. A class
// with no entry here gets the page's own paragraphs (written for Glimmers).
const HOW_BY_SLUG: Record<string, string[]> = {
  "brightest-month": [
    "Each morning a new day opens on the class page and stays open. Open it, read the steps, and do them in your notebook. Some days are a list. Some days are a whole spread.",
    "Under the steps there is one line where you can note what went on the page. It is optional. Whatever you leave there is saved to this class, on any device you open your link on, and on Day 30 any lines you left show up beside their day.",
    "The month has four weeks: look back at 2026, choose what you want more of, make the spreads, and set up a page for each month of 2027 to carry with you.",
    "Fall behind and nothing closes. Catch up whenever you can, and make it your own.",
  ],
}

export function getHowCopy(slug: string): string[] {
  return HOW_BY_SLUG[slug] ?? []
}
