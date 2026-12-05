import * as React from "react"
import { MessageCircle, Plus } from "lucide-react"

import { PageShell } from "@/components/page-shell"
import { ProductCard } from "@/components/sections/product-card"
import { Button } from "@/components/ui/button"
import { EDITIONS, PRODUCTS, defaultEdition, photoCount, productImage, startPrice, type Product } from "@/data/products"
import { MAX_HREF } from "@/data/site"
import { buildProductQuestion, whatsappHref } from "@/lib/leads"
import { useRequest } from "@/lib/request-store"
import type { Crumb } from "@/lib/seo"
import { cn, formatPrice } from "@/lib/utils"

const RELATED_COUNT = 4

function Gallery({ product }: { product: Product }) {
  const [photo, setPhoto] = React.useState(1)
  const photos = Array.from({ length: photoCount(product) }, (_, i) => i + 1)
  const alt = (n: number) => (n === 1 ? product.title : `${product.title} — фото ${n}`)
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <img
          key={photo}
          src={productImage(product.slug, photo, "sm")}
          srcSet={`${productImage(product.slug, photo, "sm")} 600w, ${productImage(product.slug, photo, "lg")} 1200w`}
          sizes="(max-width: 767px) 100vw, 620px"
          alt={alt(photo)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
      {photos.length > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {photos.map((n) => (
            <li key={n} className="shrink-0">
              <button
                type="button"
                onClick={() => setPhoto(n)}
                aria-label={`Показать фото ${n}`}
                aria-pressed={photo === n}
                className={cn("size-16 cursor-pointer overflow-hidden rounded-md border-2 transition", photo === n ? "border-primary" : "border-transparent opacity-70 hover:opacity-100")}
              >
                <img src={productImage(product.slug, n)} alt={alt(n)} loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Purchase({ product }: { product: Product }) {
  const { add } = useRequest()
  if (product.onRequest) {
    return (
      <div className="space-y-3 border-t pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-muted-foreground">Стоимость</span>
          <span className="font-mono text-lg font-medium">по запросу</span>
        </div>
        <Button variant="ember" size="lg" className="w-full" asChild>
          <a href={MAX_HREF} target="_blank" rel="noopener noreferrer">
            <MessageCircle /> Уточнить стоимость
          </a>
        </Button>
        <p className="text-xs text-muted-foreground">Откроется чат в MAX: расскажите о размере и пожеланиях, рассчитаем стоимость.</p>
      </div>
    )
  }
  const price = startPrice(product)
  return (
    <div className="space-y-3 border-t pt-5">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm text-muted-foreground">Стоимость</span>
        <span className="font-mono text-2xl font-medium">{formatPrice(price)}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="ember" size="lg" onClick={() => add(product.slug, defaultEdition(product))}>
          <Plus /> В корзину
        </Button>
        <Button variant="outline" size="lg" asChild>
          <a href={whatsappHref(buildProductQuestion(product.title, undefined, price))} target="_blank" rel="noopener noreferrer">
            <MessageCircle /> Спросить в WhatsApp
          </a>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Сроки изготовления и доставку уточним при подтверждении заказа.</p>
    </div>
  )
}

/** /katalog/<slug>/: photos, description, characteristics, price (or "ask"), related products. */
export default function ProductPage({ product, crumbs }: { product: Product; crumbs: readonly Crumb[] }) {
  const related = PRODUCTS.filter((p) => p.kind === product.kind && p.slug !== product.slug).slice(0, RELATED_COUNT)
  const specs: [string, string][] = [
    ...(product.series ? [["Серия", product.series] as [string, string]] : []),
    ...(product.finish ? [["Материал и отделка", product.finish] as [string, string]] : []),
    ...(product.lengthMm ? [["Длина", `${product.lengthMm} мм`] as [string, string]] : []),
    ...(product.size ? [["Д × Ш × В", `${product.size.l} × ${product.size.w} × ${product.size.h} мм`] as [string, string]] : []),
    ...(product.weightG ? [["Вес", `${(product.weightG / 1000).toLocaleString("ru-RU")} кг`] as [string, string]] : []),
  ]
  return (
    <PageShell crumbs={crumbs}>
      <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
        <Gallery product={product} />
        <div className="flex flex-col gap-6">
          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{product.type}</p>
            <h1 className="text-[clamp(32px,4vw,56px)] leading-[1.02] font-medium tracking-[-0.04em]">{product.title}</h1>
            <p className="text-[15px] leading-relaxed text-muted-foreground md:text-base">{product.description}</p>
          </div>

          {specs.length > 0 && (
            <section aria-labelledby="specs-title">
              <h2 id="specs-title" className="mb-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                Характеристики
              </h2>
              <dl className="divide-y border-y text-sm">
                {specs.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {product.kind === "lamp" && (
            <section aria-labelledby="editions-title">
              <h2 id="editions-title" className="mb-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                Комплектации
              </h2>
              <ul className="space-y-1.5 text-sm">
                {EDITIONS.map((e) => (
                  <li key={e.key}>
                    <span className="font-semibold">{e.title}</span> <span className="text-muted-foreground">— {e.note}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-auto">
            <Purchase product={product} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-20 md:mt-28">
          <h2 id="related-title" className="mb-8 font-serif text-3xl tracking-[-0.02em]">
            Другие модели
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} linkMode />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  )
}
