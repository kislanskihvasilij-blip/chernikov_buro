import * as React from "react"

import { Markdown } from "@/components/markdown"
import type { PageSection } from "@/data/content"
import type { Crumb } from "@/lib/seo"
import { cn } from "@/lib/utils"

/** Frame of every inner page: room for the fixed header, breadcrumbs, content column. */
export function PageShell({ crumbs, children, after }: { crumbs: readonly Crumb[]; children: React.ReactNode; after?: React.ReactNode }) {
  return (
    <main id="top">
      <div className="px-5 pt-[calc(var(--header-h)+28px)] pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-[1440px]">
          <Breadcrumbs crumbs={crumbs} />
          {children}
        </div>
      </div>
      {after}
    </main>
  )
}

export function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <nav aria-label="Хлебные крошки" className="mb-8 md:mb-12">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-foreground">
                  {crumb.name}
                </span>
              ) : (
                <>
                  <a href={crumb.path} className="transition hover:text-foreground">
                    {crumb.name}
                  </a>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** The page's single H1 plus its lead paragraph. */
export function PageHeading({ title, intro, className }: { title: string; intro?: string; className?: string }) {
  return (
    <header className={cn("mb-10 grid gap-6 md:mb-14 md:grid-cols-[1.4fr_1fr] md:items-end", className)}>
      <h1 className="text-[clamp(34px,4.6vw,68px)] leading-[1] font-medium tracking-[-0.04em]">{title}</h1>
      {intro && <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground md:justify-self-end">{intro}</p>}
    </header>
  )
}

/** Text blocks below a page's main content: heading plus markdown. */
export function PageSections({ sections }: { sections: readonly PageSection[] }) {
  return sections.map((s) => (
    <section key={s.heading} className="mt-20 max-w-3xl">
      <h2 className="mb-4 text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-[-0.03em]">{s.heading}</h2>
      <Markdown source={s.body} />
    </section>
  ))
}
