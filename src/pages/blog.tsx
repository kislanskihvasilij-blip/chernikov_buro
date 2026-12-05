import { Markdown } from "@/components/markdown"
import { PageHeading, PageSections, PageShell } from "@/components/page-shell"
import { ARTICLES, articleHref, formatDate, type Article, type PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

export function BlogPage({ page, crumbs }: { page: PageContent; crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title={page.h1} intro={page.intro} />
      {ARTICLES.length === 0 ? (
        <p className="py-10 text-muted-foreground">Первые статьи появятся здесь совсем скоро.</p>
      ) : (
        <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((a) => (
            <article key={a.slug} className="group relative">
              {a.cover ? (
                <img src={a.cover} alt={a.title} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
              ) : (
                <div className="aspect-[4/3] rounded-lg bg-muted" aria-hidden="true" />
              )}
              <time dateTime={a.date} className="mt-4 block font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                {formatDate(a.date)}
              </time>
              <h2 className="mt-1 font-serif text-[22px] leading-tight tracking-[-0.01em]">
                <a href={articleHref(a.slug)} className="after:absolute after:inset-0 after:content-['']">
                  {a.title}
                </a>
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{a.description}</p>
            </article>
          ))}
        </div>
      )}
      <PageSections sections={page.sections} />
    </PageShell>
  )
}

export function ArticlePage({ item, crumbs }: { item: Article; crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <article className="mx-auto max-w-3xl">
        <time dateTime={item.date} className="mb-4 block font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
          {formatDate(item.date)}
        </time>
        <h1 className="mb-8 text-[clamp(32px,4.2vw,56px)] leading-[1.02] font-medium tracking-[-0.04em]">{item.title}</h1>
        {item.cover && <img src={item.cover} alt={item.title} className="mb-10 w-full rounded-lg" />}
        <Markdown source={item.body} />
        <a href="/blog/" className="mt-14 inline-block text-sm font-semibold transition hover:text-primary">
          ← Все статьи
        </a>
      </article>
    </PageShell>
  )
}
