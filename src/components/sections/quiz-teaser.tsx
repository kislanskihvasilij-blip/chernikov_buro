import { QuizCta } from "@/components/quiz-cta"

/** Home-page block that invites to the quiz, which lives on /podbor/. */
export function QuizTeaser() {
  return (
    <section aria-labelledby="quiz-teaser-title" className="border-t px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-8 rounded-lg bg-muted/60 p-7 md:flex-row md:items-center md:justify-between md:gap-14 md:p-14">
        <div className="max-w-2xl">
          <p className="eyebrow mb-5 text-muted-foreground">Подбор света</p>
          <h2 id="quiz-teaser-title" className="text-[clamp(28px,3.6vw,52px)] leading-[1.04] font-medium tracking-[-0.04em]">
            Не знаете, какой светильник <span className="font-serif font-normal text-primary italic">выбрать?</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">Несколько вопросов о комнате — и мы подскажем модель и комплектацию.</p>
        </div>
        <QuizCta />
      </div>
    </section>
  )
}
