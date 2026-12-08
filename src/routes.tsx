import * as React from "react"

import { ARTICLES, CASES, VIDEOS, articleHref, caseHref, getPage } from "@/data/content"
import { PRODUCTS, photoCount, productHref, productImage, startPrice, type Product } from "@/data/products"
import { SITE_NAME } from "@/data/site"
import { absUrl, breadcrumbLd, clip, DESCRIPTION_MAX, fitTitle, organizationLd, type Crumb, type PageMeta } from "@/lib/seo"

/**
 * The route table: one entry per static page. `scripts/prerender.mjs` renders each entry to
 * dist/<path>index.html and the browser picks the same entry by location.pathname.
 * To add a page: create its component under src/pages and push one more entry below.
 */
export interface RouteDef {
  /** with leading and trailing slash, e.g. "/katalog/lam/" */
  path: string
  element: React.ReactElement
  meta: PageMeta
  /** YYYY-MM-DD, goes to sitemap.xml */
  lastmod?: string
}

const HomePage = React.lazy(() => import("@/pages/home"))
const CategoryPage = React.lazy(() => import("@/pages/category"))
const ProductPage = React.lazy(() => import("@/pages/product"))
const ContentPage = React.lazy(() => import("@/pages/content-page"))
const QuizPage = React.lazy(() => import("@/pages/quiz-page"))
const ContactsPage = React.lazy(() => import("@/pages/contacts"))
const OrdersPage = React.lazy(() => import("@/pages/orders").then((m) => ({ default: m.OrdersPage })))
const OrderPage = React.lazy(() => import("@/pages/orders").then((m) => ({ default: m.OrderPage })))
const BlogPage = React.lazy(() => import("@/pages/blog").then((m) => ({ default: m.BlogPage })))
const ArticlePage = React.lazy(() => import("@/pages/blog").then((m) => ({ default: m.ArticlePage })))

const HOME: Crumb = { name: "Главная", path: "/" }

/** Meta of a page whose texts come from content/pages/<name>.json. */
function pageMeta(name: string, crumbs: readonly Crumb[]): PageMeta {
  const page = getPage(name)
  return { title: clip(page.title, 60), description: clip(page.description, DESCRIPTION_MAX), jsonLd: [breadcrumbLd(crumbs)] }
}

/** Blog meta plus one VideoObject per Dzen short shown on the page. */
function blogMeta(crumbs: readonly Crumb[]): PageMeta {
  const meta = pageMeta("blog", crumbs)
  const videos = VIDEOS.map((v) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description,
    thumbnailUrl: v.thumb,
    uploadDate: v.date,
    duration: `P${v.duration}`,
    embedUrl: v.embed,
    contentUrl: v.dzen,
    url: v.dzen,
  }))
  return { ...meta, jsonLd: [...meta.jsonLd, ...videos] }
}

function productRoute(product: Product): RouteDef {
  const section = product.kind === "lamp" ? { name: "Светильники", path: "/svetilniki/" } : { name: "Мебель", path: "/mebel/" }
  const crumbs = [HOME, section, { name: product.title, path: productHref(product.slug) }]
  const images = Array.from({ length: photoCount(product) }, (_, i) => absUrl(productImage(product.slug, i + 1, "lg")))
  const price = product.onRequest ? null : startPrice(product)
  // "Индивидуальный пегборд" already names its type: don't print "пегборд" twice
  const named = product.title.toLowerCase().includes(product.type.toLowerCase())
  const description = clip(
    `${named ? product.title : `${product.type} ${product.title}`} от мастерской «${SITE_NAME}», Краснодар. ${product.description}${product.onRequest ? " Стоимость уточняйте." : ""}`,
    DESCRIPTION_MAX
  )
  return {
    path: productHref(product.slug),
    element: <ProductPage product={product} crumbs={crumbs} />,
    meta: {
      title: named ? fitTitle(`${product.title} | ${SITE_NAME}`) : fitTitle(`${product.title} — ${product.type.toLowerCase()} | ${SITE_NAME}`, `${product.title} | ${SITE_NAME}`),
      description,
      image: productImage(product.slug, 1, "lg"),
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          description: product.description,
          category: product.type,
          sku: product.slug,
          image: images,
          brand: { "@type": "Brand", name: SITE_NAME },
          // a price is published only where the page shows one
          ...(price !== null && {
            offers: { "@type": "Offer", url: absUrl(productHref(product.slug)), priceCurrency: "RUB", price: String(price), availability: "https://schema.org/InStock" },
          }),
        },
        breadcrumbLd(crumbs),
      ],
    },
  }
}

function buildRoutes(): RouteDef[] {
  const lampsCrumbs = [HOME, { name: "Светильники", path: "/svetilniki/" }]
  const furnitureCrumbs = [HOME, { name: "Мебель", path: "/mebel/" }]
  const ordersCrumbs = [HOME, { name: "Индивидуальные заказы", path: "/zakazy/" }]
  const blogCrumbs = [HOME, { name: "Блог", path: "/blog/" }]
  const materialsCrumbs = [HOME, { name: "Материалы", path: "/materialy/" }]
  const workshopCrumbs = [HOME, { name: "Мастерская", path: "/masterskaya/" }]
  const quizCrumbs = [HOME, { name: "Подбор света", path: "/podbor/" }]
  const contactsCrumbs = [HOME, { name: "Контакты", path: "/kontakty/" }]

  const routes: RouteDef[] = [
    {
      path: "/",
      element: <HomePage />,
      meta: {
        title: `${SITE_NAME} — светильники и мебель из дерева, Краснодар`,
        description: "Потолочные светильники из шпона дуба и фанеры с регулировкой яркости и теплоты света, управление с пульта и через Алису. Мебель из фанеры. Краснодар.",
        preload: "/hero/lamp-cutout.webp",
        jsonLd: [organizationLd()],
      },
    },
    { path: "/svetilniki/", element: <CategoryPage kind="lamp" page={getPage("svetilniki")} crumbs={lampsCrumbs} />, meta: pageMeta("svetilniki", lampsCrumbs) },
    { path: "/mebel/", element: <CategoryPage kind="furniture" page={getPage("mebel")} crumbs={furnitureCrumbs} />, meta: pageMeta("mebel", furnitureCrumbs) },
    {
      path: "/podbor/",
      element: <QuizPage crumbs={quizCrumbs} />,
      meta: {
        title: `Подбор света из дерева онлайн | ${SITE_NAME}`,
        description: "Ответьте на несколько вопросов о комнате и стиле — подскажем модель светильника из дерева и комплектацию. Мастерская в Краснодаре.",
        jsonLd: [breadcrumbLd(quizCrumbs)],
      },
    },
    { path: "/materialy/", element: <ContentPage page={getPage("materialy")} crumbs={materialsCrumbs} />, meta: pageMeta("materialy", materialsCrumbs) },
    { path: "/masterskaya/", element: <ContentPage page={getPage("masterskaya")} crumbs={workshopCrumbs} />, meta: pageMeta("masterskaya", workshopCrumbs) },
    { path: "/zakazy/", element: <OrdersPage page={getPage("zakazy")} crumbs={ordersCrumbs} />, meta: pageMeta("zakazy", ordersCrumbs) },
    { path: "/blog/", element: <BlogPage page={getPage("blog")} crumbs={blogCrumbs} />, meta: blogMeta(blogCrumbs) },
    { path: "/kontakty/", element: <ContactsPage page={getPage("kontakty")} crumbs={contactsCrumbs} />, meta: pageMeta("kontakty", contactsCrumbs) },
    ...PRODUCTS.map(productRoute),
    ...CASES.map((item): RouteDef => {
      const path = caseHref(item.slug)
      const crumbs = [...ordersCrumbs, { name: item.title, path }]
      return {
        path,
        element: <OrderPage item={item} crumbs={crumbs} />,
        meta: { title: fitTitle(`${item.title} — заказ | ${SITE_NAME}`, `${item.title} | ${SITE_NAME}`), description: clip(item.summary, DESCRIPTION_MAX), image: item.images[0], jsonLd: [breadcrumbLd(crumbs)] },
      }
    }),
    ...ARTICLES.map((item): RouteDef => {
      const path = articleHref(item.slug)
      const crumbs = [...blogCrumbs, { name: item.title, path }]
      return {
        path,
        element: <ArticlePage item={item} crumbs={crumbs} />,
        lastmod: item.date,
        meta: {
          title: fitTitle(`${item.title} | ${SITE_NAME}`, item.title),
          description: clip(item.description, DESCRIPTION_MAX),
          image: item.cover,
          type: "article",
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: item.title,
              description: item.description,
              datePublished: item.date,
              mainEntityOfPage: absUrl(path),
              image: item.cover ? [absUrl(item.cover)] : undefined,
              author: { "@type": "Organization", name: SITE_NAME },
              publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absUrl("/brand/logo-black.svg") } },
            },
            breadcrumbLd(crumbs),
          ],
        },
      }
    }),
  ]
  return routes
}

let cache: RouteDef[] | null = null
export function allRoutes(): RouteDef[] {
  return (cache ??= buildRoutes())
}

/** Finds the route for a URL path; `/svetilniki` and `/svetilniki/` are the same page. */
export function matchRoute(pathname: string): RouteDef | null {
  let path = pathname.endsWith("/") ? pathname : `${pathname}/`
  try {
    path = decodeURIComponent(path)
  } catch {
    return null
  }
  return allRoutes().find((r) => r.path === path) ?? null
}
