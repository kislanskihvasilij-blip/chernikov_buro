import { PageHeading, PageShell } from "@/components/page-shell"
import { ProductCard } from "@/components/sections/product-card"
import { Markdown } from "@/components/markdown"
import { PRODUCTS, type ProductKind } from "@/data/products"
import type { PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

/** /svetilniki/ and /mebel/: category landing with an editable intro and the product grid. */
export default function CategoryPage({ kind, page, crumbs }: { kind: ProductKind; page: PageContent; crumbs: readonly Crumb[] }) {
  const items = PRODUCTS.filter((p) => p.kind === kind)
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title={page.h1} intro={page.intro} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-14 xl:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.slug} product={p} index={i} linkMode />
        ))}
      </div>
      {page.sections.map((s) => (
        <section key={s.heading} className="mt-20 max-w-3xl">
          <h2 className="mb-4 text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-[-0.03em]">{s.heading}</h2>
          <Markdown source={s.body} />
        </section>
      ))}
    </PageShell>
  )
}
