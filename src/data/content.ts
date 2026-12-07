import { stripNulls } from "@/data/products"

/** Everything below is edited in /admin/ (Decap CMS) and stored as JSON in content/. */
export interface CaseStudy {
  slug: string
  title: string
  /** one or two lines for the list card */
  summary: string
  /** the task, markdown */
  task: string
  /** how it was solved, markdown */
  solution: string
  /** first image is the cover */
  images: string[]
  order: number
  draft: boolean
}

export interface Article {
  slug: string
  title: string
  description: string
  /** ISO date, YYYY-MM-DD */
  date: string
  cover?: string
  /** markdown */
  body: string
  draft: boolean
}

/** A short from the company's Dzen channel (content/videos.json). */
export interface Video {
  title: string
  description: string
  /** official Dzen player URL, goes into the iframe */
  embed: string
  /** page of the video on Dzen */
  dzen: string
  /** ISO date, YYYY-MM-DD */
  date: string
  /** ISO 8601 duration without the leading P, e.g. "T1M23S" */
  duration: string
  thumb: string
  /** catalog slug, shows a "Смотреть в каталоге" link */
  product?: string
}

export interface PageSection {
  heading: string
  /** markdown */
  body: string
  image?: string
  /** alt text of the picture; the heading is used when empty */
  imageAlt?: string
}

export interface PageContent {
  title: string
  description: string
  h1: string
  intro: string
  sections: PageSection[]
}

/** Preview of unpublished entries: `VITE_INCLUDE_DRAFTS=1 npm run build`. */
const SHOW_DRAFTS = import.meta.env.VITE_INCLUDE_DRAFTS === "1"

const slugOf = (file: string) => file.split("/").pop()!.replace(/\.json$/, "")

function load<T extends { slug: string; draft?: boolean }>(files: Record<string, unknown>): T[] {
  return Object.entries(files)
    .map(([file, data]) => {
      const item = stripNulls(data) as T
      return { ...item, slug: item.slug || slugOf(file) }
    })
    .filter((item) => SHOW_DRAFTS || !item.draft)
}

const orderFiles = import.meta.glob<unknown>("/content/orders/*.json", { eager: true, import: "default" })
const articleFiles = import.meta.glob<unknown>("/content/articles/*.json", { eager: true, import: "default" })
const pageFiles = import.meta.glob<unknown>("/content/pages/*.json", { eager: true, import: "default" })

export const CASES: readonly CaseStudy[] = load<CaseStudy>(orderFiles)
  .map((c) => ({ ...c, images: c.images ?? [], order: c.order ?? 1000 }))
  .sort((a, b) => a.order - b.order)

export const ARTICLES: readonly Article[] = load<Article>(articleFiles).sort((a, b) => b.date.localeCompare(a.date))

const videoFile = import.meta.glob<{ videos: Video[] }>("/content/videos.json", { eager: true, import: "default" })

export const VIDEOS: readonly Video[] = (Object.values(videoFile)[0]?.videos ?? [])
  .map((v) => stripNulls(v))
  .sort((a, b) => b.date.localeCompare(a.date))

export const DZEN_CHANNEL = "https://dzen.ru/id/6a6f828063038b47466d3706"

/** "T1M23S" -> "1:23" */
export function formatDuration(iso: string): string {
  const m = /T(?:(\d+)M)?(?:(\d+)S)?/.exec(iso)
  return `${Number(m?.[1] ?? 0)}:${String(Number(m?.[2] ?? 0)).padStart(2, "0")}`
}

export function getPage(name: string): PageContent {
  const raw = Object.entries(pageFiles).find(([file]) => slugOf(file) === name)?.[1]
  if (!raw) throw new Error(`content/pages/${name}.json is missing`)
  const page = stripNulls(raw) as PageContent
  return { ...page, sections: page.sections ?? [] }
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
}

export const caseHref = (slug: string) => `/zakazy/${slug}/`
export const articleHref = (slug: string) => `/blog/${slug}/`
