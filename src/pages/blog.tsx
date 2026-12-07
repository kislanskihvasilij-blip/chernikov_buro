import * as React from "react"
import { PlayIcon } from "lucide-react"

import { Markdown } from "@/components/markdown"
import { PageHeading, PageSections, PageShell } from "@/components/page-shell"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ARTICLES, DZEN_CHANNEL, VIDEOS, articleHref, formatDate, formatDuration, type Article, type PageContent, type Video } from "@/data/content"
import { productHref } from "@/data/products"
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
      <VideoSection />
      <PageSections sections={page.sections} />
    </PageShell>
  )
}

const LINK = "text-sm font-semibold underline-offset-4 transition hover:text-primary hover:underline"

function VideoSection() {
  const [active, setActive] = React.useState<Video | null>(null)
  if (VIDEOS.length === 0) return null
  return (
    <section aria-labelledby="videos-heading" className="mt-20 md:mt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <h2 id="videos-heading" className="text-[clamp(28px,3.4vw,44px)] leading-[1.05] font-medium tracking-[-0.03em]">
          Видео из мастерской
        </h2>
        <a href={DZEN_CHANNEL} target="_blank" rel="noopener" className={LINK}>
          Канал на Дзене →
        </a>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
        {VIDEOS.map((v) => (
          <li key={v.dzen}>
            <button type="button" onClick={() => setActive(v)} className="group block w-full cursor-pointer text-left">
              <span className="relative block aspect-[9/16] overflow-hidden rounded-lg bg-muted">
                <img src={v.thumb} alt={v.title} loading="lazy" width={337} height={600} className="size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid size-12 place-items-center rounded-full bg-background/85 text-foreground backdrop-blur transition group-hover:bg-primary group-hover:text-primary-foreground">
                    <PlayIcon className="size-5 translate-x-px fill-current" aria-hidden="true" />
                  </span>
                </span>
                <span className="absolute right-2 bottom-2 rounded bg-night/75 px-1.5 py-0.5 font-mono text-[11px] text-on-night">{formatDuration(v.duration)}</span>
              </span>
              <time dateTime={v.date} className="mt-3 block font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
                {formatDate(v.date)}
              </time>
              <span className="mt-1 block text-[15px] leading-snug font-medium">{v.title}</span>
              <span className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{v.description}</span>
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-[440px] p-4 sm:p-5">
          {active && <VideoPlayer video={active} />}
        </DialogContent>
      </Dialog>
    </section>
  )
}

function VideoPlayer({ video }: { video: Video }) {
  return (
    <div>
      <div className="mx-auto aspect-[9/16] h-[min(66svh,600px)] overflow-hidden rounded-lg bg-night">
        <iframe
          src={video.embed}
          title={video.title}
          allow="autoplay; fullscreen; accelerometer; gyroscope; picture-in-picture; encrypted-media"
          className="size-full border-0"
        />
      </div>
      <DialogTitle className="mt-4 text-xl">{video.title}</DialogTitle>
      <DialogDescription className="mt-1.5 text-sm">{video.description}</DialogDescription>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {video.product && (
          <a href={productHref(video.product)} className={LINK}>
            Смотреть в каталоге
          </a>
        )}
        <a href={video.dzen} target="_blank" rel="noopener" className={LINK}>
          Открыть в Дзене
        </a>
      </div>
    </div>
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
