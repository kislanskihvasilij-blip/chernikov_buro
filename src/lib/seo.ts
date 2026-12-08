import { CONTACTS, LEGAL, SITE_NAME, SITE_ORIGIN, SOCIALS } from "@/data/site"

export interface Crumb {
  name: string
  path: string
}

export interface PageMeta {
  title: string
  description: string
  /** site path of the share image (defaults to the site-wide og-image) */
  image?: string
  type?: "website" | "article"
  noindex?: boolean
  /** image the first screen needs at once, preloaded in <head> */
  preload?: string
  jsonLd: readonly object[]
}

export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 160
export const DEFAULT_IMAGE = "/og-image.jpg"

export const absUrl = (path: string): string => `${SITE_ORIGIN}${path}`

/** Ends after the last whole sentence that fits (if it keeps at least half), else at a word with an ellipsis. */
export function clip(text: string, max: number): string {
  const flat = text.replace(/\s+/g, " ").trim()
  if (flat.length <= max) return flat
  const lastStop = Math.max(...[". ", "! ", "? "].map((s) => flat.lastIndexOf(s, max - 1)))
  if (lastStop >= max / 2) return flat.slice(0, lastStop + 1)
  return `${flat.slice(0, max - 1).replace(/\s+\S*$/, "")}…`
}

/** First candidate that fits the title limit; the last one is clipped if none does. */
export function fitTitle(...candidates: string[]): string {
  return candidates.find((c) => c.length <= TITLE_MAX) ?? clip(candidates[candidates.length - 1], TITLE_MAX)
}

export function breadcrumbLd(crumbs: readonly Crumb[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absUrl(c.path) })),
  }
}

export function organizationLd(): object {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE_NAME,
    legalName: LEGAL.owner,
    url: absUrl("/"),
    logo: absUrl("/brand/logo-black.svg"),
    image: absUrl(DEFAULT_IMAGE),
    telephone: CONTACTS.phoneDisplay,
    email: CONTACTS.email,
    taxID: LEGAL.inn,
    address: { "@type": "PostalAddress", streetAddress: "ул. Зиповская, 5В", addressLocality: "Краснодар", addressCountry: "RU" },
    sameAs: SOCIALS.map((s) => s.href),
  }
}
