import { PageHeading, PageShell } from "@/components/page-shell"
import { Quiz } from "@/components/sections/quiz"
import type { Crumb } from "@/lib/seo"

/** /podbor/: the light-picking quiz as the main content of its own page. */
export default function QuizPage({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <PageShell crumbs={crumbs}>
      <PageHeading title="Подбор света из дерева" intro="Несколько вопросов о комнате и вкусе — и мы подскажем модель и комплектацию." />
      <Quiz />
      <p className="mt-14 max-w-xl text-[15px] leading-relaxed text-muted-foreground md:mt-20">
        Хотите сразу посмотреть, из чего выбирать? Откройте <a href="/svetilniki/" className="text-foreground underline underline-offset-4">каталог светильников</a> или напишите нам — подскажем по фото вашей комнаты.
      </p>
    </PageShell>
  )
}
