import { prerender } from "react-dom/static"

import App from "./App"
import { NOT_FOUND_PATH } from "./pages/not-found"
import { allRoutes } from "./routes"
import { SITE_ORIGIN } from "./data/site"
import type { PageMeta } from "./lib/seo"

export { SITE_ORIGIN, NOT_FOUND_PATH }
export { buildYml } from "./lib/yml"

export const NOT_FOUND_META: PageMeta = {
  title: "Страница не найдена — Черников Бюро",
  description: "Такой страницы нет. Вернитесь на главную или загляните в каталог светильников и мебели.",
  noindex: true,
  jsonLd: [],
}

/** What the prerender script needs to know about each page, without the React elements. */
export function listRoutes(): { path: string; meta: PageMeta; lastmod?: string }[] {
  return allRoutes().map(({ path, meta, lastmod }) => ({ path, meta, lastmod }))
}

/** HTML of one page (all lazy chunks resolved); `null` renders the 404 page. */
export async function renderPage(path: string | null): Promise<string> {
  const route = path === null ? null : (allRoutes().find((r) => r.path === path) ?? null)
  const { prelude } = await prerender(<App route={route} />)
  return new Response(prelude).text()
}
