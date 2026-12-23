// Slug -> day content (server-only). One switch so the gated pages stay
// generic; a new class adds a content file and a line here.

import "server-only"
import { statSync } from "node:fs"
import path from "node:path"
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

// The name a printable saves under (walkthrough finding A4, 12/17): the class and
// the button's own words, not the file on disk ("Lesson_3.pdf" was the week 3
// sticker sheet). "Download the Chapter 1 booklet (PDF, 14 pages)" in The
// Creative Life: Documented saves as "The Creative Life Documented - Chapter 1
// booklet.pdf"; "The week 3 printable (PDF)" in Your Brightest Year Yet saves
// as "Your Brightest Year Yet - Week 3 printable.pdf".
export function downloadName(classTitle: string, file: { name: string; label: string }): string {
  const words = file.label
    .replace(/^(download\s+)?(the\s+)?/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\s+(pdf|jpg)$/i, "")
    .trim()
  const label = words ? words[0].toUpperCase() + words.slice(1) : path.parse(file.name).name
  const clean = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim()
  return `${clean(classTitle)} - ${clean(label)}${path.extname(file.name).toLowerCase()}`
}

// "6.8 MB" for a printable, read from the file the route serves; null if missing.
export function fileSize(slug: string, name: string): string | null {
  try {
    const bytes = statSync(path.join(process.cwd(), "content", "classes", slug, "files", path.basename(name))).size
    return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`
  } catch {
    return null
  }
}

const CONTAINER_BY_SLUG: Record<string, { welcome: ContainerCue[]; walkthrough: ContainerCue[] }> = {
  glimmers: GLIMMERS_CONTAINER,
}

export function getContainerCues(slug: string, which: "welcome" | "walkthrough"): ContainerCue[] {
  return CONTAINER_BY_SLUG[slug]?.[which] ?? []
}
