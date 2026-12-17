// Slug -> day content (server-only). One switch so the gated pages stay
// generic; a new class adds a content file and a line here.

import "server-only"
import type { ClassDay } from "@/content/classes/glimmers"
import { GLIMMERS_DAYS, GLIMMERS_CONTAINER, type ContainerCue } from "@/content/classes/glimmers"
import { BRUSH_LETTERING_LESSONS } from "@/content/classes/brush-lettering"
import { FRESH_TAKES_LESSONS } from "@/content/classes/fresh-takes"
import { CREATIVE_LIFE_DOCUMENTED_LESSONS } from "@/content/classes/creative-life-documented"
import { BRIGHTEST_YEAR_YET_LESSONS } from "@/content/classes/brightest-year-yet"
import { LIFT_YOUR_CREATIVE_SPIRITS_LESSONS } from "@/content/classes/lift-your-creative-spirits"

const DAYS_BY_SLUG: Record<string, ClassDay[]> = {
  glimmers: GLIMMERS_DAYS,
  "brush-lettering": BRUSH_LETTERING_LESSONS,
  "fresh-takes": FRESH_TAKES_LESSONS,
  "creative-life-documented": CREATIVE_LIFE_DOCUMENTED_LESSONS,
  "brightest-year-yet": BRIGHTEST_YEAR_YET_LESSONS,
  "lift-your-creative-spirits": LIFT_YOUR_CREATIVE_SPIRITS_LESSONS,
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
}

export function getContainerCues(slug: string, which: "welcome" | "walkthrough"): ContainerCue[] {
  return CONTAINER_BY_SLUG[slug]?.[which] ?? []
}
