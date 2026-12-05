import * as React from "react"

import { Hero } from "@/components/sections/hero"
import { Statement } from "@/components/sections/statement"

// Everything below the first two screens is split out: the hero paints without GSAP or Radix,
// and these chunks start downloading as soon as the first render commits.
const ScatterGallery = React.lazy(() => import("@/components/sections/scatter-gallery").then((m) => ({ default: m.ScatterGallery })))
const Catalog = React.lazy(() => import("@/components/sections/catalog").then((m) => ({ default: m.Catalog })))
const QuizTeaser = React.lazy(() => import("@/components/sections/quiz-teaser").then((m) => ({ default: m.QuizTeaser })))
const OrdersTeaser = React.lazy(() => import("@/components/sections/orders-teaser").then((m) => ({ default: m.OrdersTeaser })))
const LightDemo = React.lazy(() => import("@/components/sections/light-demo").then((m) => ({ default: m.LightDemo })))
const Benefits = React.lazy(() => import("@/components/sections/benefits").then((m) => ({ default: m.Benefits })))
const Process = React.lazy(() => import("@/components/sections/process").then((m) => ({ default: m.Process })))
const Documents = React.lazy(() => import("@/components/sections/documents").then((m) => ({ default: m.Documents })))
const Contact = React.lazy(() => import("@/components/sections/contact").then((m) => ({ default: m.Contact })))
const SeoText = React.lazy(() => import("@/components/sections/seo-text").then((m) => ({ default: m.SeoText })))

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Statement />
      <React.Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>
        <ScatterGallery />
        <Catalog />
        <QuizTeaser />
        <OrdersTeaser />
        <LightDemo />
        <Benefits />
        <Process />
        <Documents />
        <Contact />
        <SeoText />
      </React.Suspense>
    </main>
  )
}
