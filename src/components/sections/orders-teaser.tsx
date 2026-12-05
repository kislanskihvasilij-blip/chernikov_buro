import { ArrowRight } from "lucide-react"

import { CaseCard } from "@/components/case-card"
import { CASES } from "@/data/content"

const TEASER_COUNT = 3

/** Home-page block: a few finished custom orders and a way into the full list. */
export function OrdersTeaser() {
  const cases = CASES.slice(0, TEASER_COUNT)
  return (
    <section id="orders" aria-labelledby="orders-title" className="border-t px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <p className="eyebrow mb-6 text-muted-foreground">Индивидуальные заказы</p>
            <h2 id="orders-title" className="text-[clamp(34px,4.6vw,68px)] leading-[1] font-medium tracking-[-0.04em]">
              Сделаем под
              <br />
              <span className="font-serif font-normal text-primary italic">ваши размеры</span>
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground md:justify-self-end">
            Светильники и мебель по вашим размерам и задаче: от нестандартной ниши до света для всего дома.
          </p>
        </div>
        {cases.length > 0 && (
          <div className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {cases.map((c, i) => (
              <CaseCard key={c.slug} item={c} index={i} />
            ))}
          </div>
        )}
        <a href="/zakazy/" className="mt-10 inline-flex items-center gap-2 text-sm font-semibold transition hover:text-primary">
          Все индивидуальные заказы <ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  )
}
