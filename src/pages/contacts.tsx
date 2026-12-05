import * as React from "react"

import { PageHeading, PageShell } from "@/components/page-shell"
import { CONTACTS, LEGAL } from "@/data/site"
import type { PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

const Contact = React.lazy(() => import("@/components/sections/contact").then((m) => ({ default: m.Contact })))

/** Contacts, requisites and the request form (the home page's contact section, reused). */
export default function ContactsPage({ page, crumbs }: { page: PageContent; crumbs: readonly Crumb[] }) {
  const rows: readonly (readonly [string, React.ReactNode])[] = [
    ["Наименование", LEGAL.owner],
    ["ИНН", LEGAL.inn],
    ["ОГРНИП", LEGAL.ogrnip],
    ["Адрес мастерской", CONTACTS.address],
    ["Телефон", <a key="p" href={CONTACTS.phoneHref} className="hover:text-primary">{CONTACTS.phoneDisplay}</a>],
    ["Почта", <a key="e" href={`mailto:${CONTACTS.email}`} className="hover:text-primary">{CONTACTS.email}</a>],
  ]
  return (
    <PageShell
      crumbs={crumbs}
      after={
        <React.Suspense fallback={null}>
          <Contact />
        </React.Suspense>
      }
    >
        <PageHeading title={page.h1} intro={page.intro} />
        <section aria-labelledby="requisites-title" className="max-w-3xl">
          <h2 id="requisites-title" className="mb-4 font-serif text-3xl tracking-[-0.02em]">
            Реквизиты
          </h2>
          <dl className="divide-y border-y">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[200px_1fr]">
                <dt className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase sm:pt-1">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
    </PageShell>
  )
}
