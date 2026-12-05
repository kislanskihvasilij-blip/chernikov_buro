import { Markdown } from "@/components/markdown"
import { PageHeading, PageShell } from "@/components/page-shell"
import type { PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

/** Text page built from content/pages/<name>.json: intro plus heading / text / picture sections. */
export default function ContentPage({ page, crumbs }: { page: PageContent; crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title={page.h1} intro={page.intro} />
      <div className="space-y-16 md:space-y-24">
        {page.sections.map((s, i) => (
          <section key={s.heading} className={s.image ? "grid gap-8 md:grid-cols-2 md:items-center md:gap-14" : "max-w-3xl"}>
            <div className={s.image && i % 2 === 1 ? "md:order-2" : undefined}>
              <h2 className="mb-4 text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-[-0.03em]">{s.heading}</h2>
              <Markdown source={s.body} />
            </div>
            {s.image && (
              // the first picture opens the page: it comes first on phones too and is not lazy
              <img src={s.image} alt={s.imageAlt || s.heading} loading={i === 0 ? "eager" : "lazy"} className={i === 0 ? "w-full rounded-lg max-md:order-first" : "w-full rounded-lg"} />
            )}
          </section>
        ))}
      </div>
    </PageShell>
  )
}
