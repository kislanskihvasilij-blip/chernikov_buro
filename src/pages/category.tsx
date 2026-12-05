import { PageHeading, PageSections, PageShell } from "@/components/page-shell"
import { Quiz } from "@/components/sections/quiz"
import { QuizCta } from "@/components/quiz-cta"
import { ProductCard } from "@/components/sections/product-card"
import { PRODUCTS, type ProductKind } from "@/data/products"
import type { PageContent } from "@/data/content"
import type { Crumb } from "@/lib/seo"

/** /svetilniki/ and /mebel/: category landing with an editable intro and the product grid. */
export default function CategoryPage({ kind, page, crumbs }: { kind: ProductKind; page: PageContent; crumbs: readonly Crumb[] }) {
  const items = PRODUCTS.filter((p) => p.kind === kind)
  return (
    <PageShell crumbs={crumbs} after={kind === "lamp" ? <Quiz /> : undefined}>
      <PageHeading title={page.h1} intro={page.intro} />
      {kind === "lamp" && (
        <div className="-mt-4 mb-10 md:-mt-8 md:mb-14">
          <QuizCta />
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 md:gap-y-14 xl:grid-cols-4">
        {items.map((p, i) => (
          <ProductCard key={p.slug} product={p} index={i} linkMode />
        ))}
      </div>
      <PageSections sections={page.sections} />
    </PageShell>
  )
}
