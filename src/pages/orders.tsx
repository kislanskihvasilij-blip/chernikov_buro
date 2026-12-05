import { CaseCard } from "@/components/case-card"
import { Markdown } from "@/components/markdown"
import { PageHeading, PageSections, PageShell } from "@/components/page-shell"
import { CASES, type CaseStudy, type PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

export function OrdersPage({ page, crumbs }: { page: PageContent; crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title={page.h1} intro={page.intro} />
      {CASES.length === 0 ? (
        <p className="py-10 text-muted-foreground">Примеры заказов появятся здесь совсем скоро.</p>
      ) : (
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {CASES.map((c, i) => (
            <CaseCard key={c.slug} item={c} index={i} />
          ))}
        </div>
      )}
      <PageSections sections={page.sections} />
    </PageShell>
  )
}

/** One case: task, how it was solved, photo gallery. */
export function OrderPage({ item, crumbs }: { item: CaseStudy; crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title={item.title} intro={item.summary} />
      <div className="grid max-w-5xl gap-12 md:grid-cols-2">
        <section aria-labelledby="task-title">
          <h2 id="task-title" className="mb-4 font-serif text-3xl tracking-[-0.02em]">
            Задача
          </h2>
          <Markdown source={item.task} />
        </section>
        <section aria-labelledby="solution-title">
          <h2 id="solution-title" className="mb-4 font-serif text-3xl tracking-[-0.02em]">
            Как мы решили
          </h2>
          <Markdown source={item.solution} />
        </section>
      </div>
      {item.images.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-16">
          <h2 id="gallery-title" className="mb-6 font-serif text-3xl tracking-[-0.02em]">
            Фотографии
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {item.images.map((src, i) => (
              <img key={src} src={src} alt={`${item.title} — фото ${i + 1}`} loading="lazy" className="w-full rounded-lg" />
            ))}
          </div>
        </section>
      )}
      <a href="/zakazy/" className="mt-14 inline-block text-sm font-semibold transition hover:text-primary">
        ← Все индивидуальные заказы
      </a>
    </PageShell>
  )
}
