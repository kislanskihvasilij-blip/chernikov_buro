import { PageHeading, PageShell } from "@/components/page-shell"
import { Button } from "@/components/ui/button"

export const NOT_FOUND_PATH = "/404.html"

export default function NotFoundPage() {
  return (
    <PageShell crumbs={[{ name: "Главная", path: "/" }, { name: "Страница не найдена", path: NOT_FOUND_PATH }]}>
      <PageHeading title="Страница не найдена" intro="Такой страницы нет — возможно, адрес изменился. Вернитесь на главную или загляните в каталог." />
      <div className="flex flex-wrap gap-3">
        <Button variant="ember" size="lg" asChild>
          <a href="/">На главную</a>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <a href="/svetilniki/">Светильники</a>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <a href="/mebel/">Мебель</a>
        </Button>
      </div>
    </PageShell>
  )
}
