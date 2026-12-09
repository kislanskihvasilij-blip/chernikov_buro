import { LEGAL, SITE_NAME, SITE_ORIGIN } from "@/data/site"
import { PRODUCTS, photoCount, productHref, productImage, startPrice, type Product } from "@/data/products"

/** YML (Yandex Market Language) product feed, written to /yml.xml for Яндекс Директ / Бизнес. */

const CATEGORIES = { lamp: { id: 1, name: "Светильники" }, furniture: { id: 2, name: "Мебель" } } as const
const MAX_PICTURES = 10

const xml = (text: string | number) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")

const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE_ORIGIN}/${url.replace(/^\//, "")}`)

/** YML offer ids allow only Latin letters and digits, up to 20 chars: a stable FNV-1a hash of the slug fits. */
export function offerId(slug: string): string {
  let hash = 0x811c9dc5
  for (const ch of slug) hash = Math.imul(hash ^ ch.charCodeAt(0), 0x01000193) >>> 0
  return `cb${hash.toString(36)}`
}

function offer(product: Product): string {
  const name = product.title.toLowerCase().includes(product.type.toLowerCase()) ? product.title : `${product.type} ${product.title}`
  const pictures = Array.from({ length: Math.min(photoCount(product), MAX_PICTURES) }, (_, i) =>
    `<picture>${xml(absolute(productImage(product.slug, i + 1, "lg")))}</picture>`)
  const dims = product.size
    ? [["Длина", product.size.l], ["Ширина", product.size.w], ["Высота", product.size.h]].map(([n, mm]) => `<param name="${n}" unit="мм">${mm}</param>`)
    : []
  return [
    `<offer id="${offerId(product.slug)}" available="true">`,
    `  <name>${xml(name)}</name>`,
    `  <vendor>${xml(SITE_NAME)}</vendor>`,
    `  <vendorCode>${xml(product.slug)}</vendorCode>`,
    `  <url>${xml(`${SITE_ORIGIN}${productHref(product.slug)}`)}</url>`,
    `  <price>${startPrice(product)}</price>`,
    "  <currencyId>RUR</currencyId>",
    `  <categoryId>${CATEGORIES[product.kind].id}</categoryId>`,
    ...pictures.map((p) => `  ${p}`),
    `  <description>${xml(product.description)}</description>`,
    ...dims.map((d) => `  ${d}`),
    "</offer>",
  ].join("\n      ")
}

/** Products without a catalog price (made to order, "уточняйте") can't be offers: YML requires a price. */
export function buildYml(date = new Date()): string {
  const offers = PRODUCTS.filter((p) => startPrice(p) > 0).map(offer)
  const categories = Object.values(CATEGORIES).map((c) => `<category id="${c.id}">${c.name}</category>`)
  return `<?xml version="1.0" encoding="UTF-8"?>
<yml_catalog date="${date.toISOString().slice(0, 19)}+00:00">
  <shop>
    <name>${xml(SITE_NAME)}</name>
    <company>${xml(LEGAL.owner)}</company>
    <url>${SITE_ORIGIN}/</url>
    <currencies>
      <currency id="RUR" rate="1"/>
    </currencies>
    <categories>
      ${categories.join("\n      ")}
    </categories>
    <offers>
      ${offers.join("\n      ")}
    </offers>
  </shop>
</yml_catalog>
`
}
