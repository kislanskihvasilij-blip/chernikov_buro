// Runs after `vite build` and `vite build --ssr`: writes one static HTML file per route
// (dist/<route>/index.html) with the page already rendered inside, plus 404.html,
// sitemap.xml and robots.txt. The browser then hydrates the markup.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"

const root = path.resolve(import.meta.dirname, "..")
const dist = path.join(root, "dist")
const ssrDir = path.join(root, "dist-ssr")

const server = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href)
const { SITE_ORIGIN, NOT_FOUND_PATH, NOT_FOUND_META, listRoutes, renderPage } = server

const TITLE_MAX = 60
const DESCRIPTION_MAX = 160
const DEFAULT_IMAGE = "/og-image.jpg"
const SITE_NAME = "Черников Бюро"

const template = await readFile(path.join(dist, "index.html"), "utf8")
if (!template.includes("<!--seo-head-->") || !template.includes('<div id="root"></div>')) {
  throw new Error("dist/index.html lost the <!--seo-head--> marker or the empty #root")
}

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
// "<" inside a JSON-LD script could close it early
const jsonScript = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\u003c")}</script>`

function headTags(route, canonicalPath) {
  const { meta } = route
  const image = `${SITE_ORIGIN}${meta.image ?? DEFAULT_IMAGE}`
  const isDefaultImage = !meta.image
  const lines = [
    `<meta name="description" content="${esc(meta.description)}" />`,
    canonicalPath ? `<link rel="canonical" href="${SITE_ORIGIN}${canonicalPath}" />` : "",
    meta.noindex ? '<meta name="robots" content="noindex, nofollow" />' : "",
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:type" content="${meta.type ?? "website"}" />`,
    '<meta property="og:locale" content="ru_RU" />',
    canonicalPath ? `<meta property="og:url" content="${SITE_ORIGIN}${canonicalPath}" />` : "",
    `<meta property="og:image" content="${esc(image)}" />`,
    isDefaultImage ? '<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />' : "",
    isDefaultImage ? '<meta property="og:image:alt" content="Деревянный подвесной светильник и надпись «Свет, собранный из дерева»" />' : "",
    '<meta name="twitter:card" content="summary_large_image" />',
    meta.preload ? `<link rel="preload" as="image" href="${esc(meta.preload)}" type="image/webp" />` : "",
    ...meta.jsonLd.map(jsonScript),
  ]
  return lines.filter(Boolean).join("\n    ")
}

const problems = []
function check(route, html) {
  const { path: p, meta } = route
  if ([...meta.title].length > TITLE_MAX) problems.push(`${p}: title is ${[...meta.title].length} chars (max ${TITLE_MAX})`)
  if ([...meta.description].length > DESCRIPTION_MAX) problems.push(`${p}: description is ${[...meta.description].length} chars (max ${DESCRIPTION_MAX})`)
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1 !== 1) problems.push(`${p}: ${h1} <h1> elements (need exactly 1)`)
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\balt=/.test(img)) problems.push(`${p}: <img> without alt: ${img.slice(0, 90)}`)
  }
}

async function writePage(route, outFile, canonicalPath) {
  const body = await renderPage(route.path === NOT_FOUND_PATH ? null : route.path)
  check(route, body)
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.meta.title)}</title>`)
    .replace("<!--seo-head-->", headTags(route, canonicalPath))
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  const file = path.join(dist, outFile)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, html)
}

const routes = listRoutes()
for (const route of routes) {
  await writePage(route, route.path === "/" ? "index.html" : `${route.path.slice(1)}index.html`, route.path)
}
await writePage({ path: NOT_FOUND_PATH, meta: NOT_FOUND_META }, "404.html", null)

// Yandex reads Host, Sitemap and sitemap URLs of an IDN domain in punycode; `new URL` converts it.
// Pages themselves (canonical, og:url) use SITE_ORIGIN as written.
const asciiOrigin = new URL(SITE_ORIGIN).origin
const urls = routes
  .map((r) => `  <url><loc>${asciiOrigin}${r.path}</loc>${r.lastmod ? `<lastmod>${r.lastmod}</lastmod>` : ""}</url>`)
  .join("\n")
await writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)

await writeFile(
  path.join(dist, "robots.txt"),
  `User-agent: *\nDisallow: /admin/\nDisallow: /api/\n\nHost: ${asciiOrigin}\nSitemap: ${asciiOrigin}/sitemap.xml\n`
)

await rm(ssrDir, { recursive: true, force: true })

if (problems.length) {
  console.error(`prerender: ${problems.length} problem(s):\n  ${problems.join("\n  ")}`)
  process.exit(1)
}
console.log(`prerender: ${routes.length} pages + 404.html, sitemap.xml, robots.txt`)
