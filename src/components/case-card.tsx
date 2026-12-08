import { PhotoReveal } from "@/components/ui/photo-reveal"
import { caseHref, type CaseStudy } from "@/data/content"

/** List card of a custom order: cover photo, title, one-line task. */
export function CaseCard({ item, index }: { item: CaseStudy; index: number }) {
  return (
    <article className="group relative">
      {item.images[0] ? (
        <PhotoReveal
          src={item.images[0]}
          hoverSrc={item.images[1]}
          alt={item.title}
          delay={(index % 3) * 90}
          className="aspect-[4/3] rounded-lg"
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex aspect-[4/3] flex-col justify-between rounded-lg bg-muted p-5 transition-colors duration-500 group-hover:bg-muted/70" aria-hidden="true">
          <span className="eyebrow text-muted-foreground">Индивидуальный заказ</span>
          <span className="line-clamp-4 font-serif text-[clamp(22px,2.2vw,30px)] leading-tight text-primary italic">{item.title}</span>
        </div>
      )}
      <h3 className="mt-4 font-serif text-[21px] leading-tight tracking-[-0.01em]">
        <a href={caseHref(item.slug)} className="after:absolute after:inset-0 after:content-['']">
          {item.title}
        </a>
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{item.summary}</p>
    </article>
  )
}
