import { asset } from "@/lib/utils"

export type ProductKind = "lamp" | "furniture"
export type LampSeries = "Mid Century" | "Simplex" | "Rounded"
export type EditionKey = "base" | "dim" | "dimWarm" | "smart"

export interface Edition {
  key: EditionKey
  title: string
  note: string
}

/** The live store sells every lamp in these four editions (Tilda "Умный дом / яркость / теплота" options). */
export const EDITIONS: readonly Edition[] = [
  { key: "base", title: "Базовая", note: "Включение и выключение с пульта" },
  { key: "dim", title: "Регулировка яркости", note: "Плавно приглушайте свет пультом" },
  { key: "dimWarm", title: "Яркость и теплота света", note: "От бодрого белого до тёплого вечернего" },
  { key: "smart", title: "Умный дом · Алиса", note: "Голосом и из приложения, с яркостью и теплотой" },
]

export interface Product {
  slug: string
  title: string
  type: string
  kind: ProductKind
  series?: LampSeries
  finish?: string
  lengthMm?: 800 | 1000 | 1200
  prices: { base: number } & Partial<Record<Exclude<EditionKey, "base">, number>>
  /** the base edition is out of stock on the live site, so it starts from "dim" */
  baseSoldOut?: boolean
  size?: { l: number; w: number; h: number }
  weightG?: number
  description: string
  /** photo files in public/products: 1 and 2 are the square card shots, 3+ are shown whole in the dialog */
  photos?: number
  /** uploaded photos (CMS): when present they replace the `<slug>-<n>.webp` files */
  images?: string[]
  /** no catalog price: the card asks to clarify the cost in MAX instead of adding to the cart */
  onRequest?: boolean
}

/** Products live in content/products/*.json (edited in /admin/); `order` sets the catalog order. */
const raw = import.meta.glob<Record<string, unknown>>("/content/products/*.json", { eager: true, import: "default" })

/** Decap writes empty optional fields as null: drop them so the typed code sees `undefined`. */
export function stripNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripNulls) as T
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== null && v !== "").map(([k, v]) => [k, stripNulls(v)])) as T
  }
  return value
}

function toProduct([file, data]: [string, Record<string, unknown>]): Product & { order: number } {
  const p = stripNulls(data) as unknown as Product & { order?: number }
  const slug = p.slug ?? file.split("/").pop()!.replace(/\.json$/, "")
  return { ...p, slug, prices: { ...p.prices, base: p.prices?.base ?? 0 }, order: p.order ?? 1000 }
}

export const PRODUCTS: readonly Product[] = Object.entries(raw)
  .map(toProduct)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "ru"))

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]))

export function findProduct(slug: string): Product | undefined {
  return BY_SLUG.get(slug)
}

/**
 * Where to anchor product photos in square frames: square shots fit untouched, and the portrait
 * lamp shots lose empty wall at the bottom rather than the ceiling canopy at the top.
 */
export const PHOTO_FOCUS = "50% 30%"

export function photoCount(product: Product): number {
  return product.images?.length || (product.photos ?? 2)
}

/** Photo `index` (1-based) of a product; uploaded `images` win over the file naming convention. */
export function productImage(slug: string, index: number, size: "sm" | "lg" = "sm"): string {
  const uploaded = findProduct(slug)?.images?.[index - 1]
  if (uploaded) return uploaded
  return asset(`products/${slug}-${index}${size === "sm" ? "-sm" : ""}.webp`)
}

export function editionPrice(product: Product, edition: EditionKey | null): number {
  if (!edition) return product.prices.base
  return product.prices[edition] ?? product.prices.base
}

export function defaultEdition(product: Product): EditionKey | null {
  if (product.kind !== "lamp") return null
  return product.baseSoldOut ? "dim" : "base"
}

/** The price a visitor can actually order at (what the live card shows). */
export function startPrice(product: Product): number {
  return editionPrice(product, defaultEdition(product))
}

export function isEditionAvailable(product: Product, edition: EditionKey): boolean {
  return !(edition === "base" && product.baseSoldOut) && product.prices[edition] !== undefined
}

export function editionTitle(edition: EditionKey | null): string | undefined {
  return EDITIONS.find((e) => e.key === edition)?.title
}

export function productHref(slug: string): string {
  return `/katalog/${slug}/`
}
