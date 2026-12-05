import * as React from "react"
import { ArrowLeft, ArrowRight, Check, MessageCircle, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { LEGAL, MAX_HREF } from "@/data/site"
import { productHref, productImage, type Product } from "@/data/products"
import { buildLeadMessage, isValidPhone, mailtoHref, sendLead, whatsappHref, type Lead } from "@/lib/leads"
import { reachGoal } from "@/lib/metrika"
import { MAX_AREA, QUIZ_STEPS, areaHint, quizAnswerLines, recommendEdition, recommendLamps, type QuizAnswers, type QuizStep } from "@/lib/quiz"
import { cn } from "@/lib/utils"

type Status = "idle" | "sending" | "sent" | "failed"

const TOTAL = QUIZ_STEPS.length
const STEP_ANIMATION = "animate-[quiz-in_0.45s_cubic-bezier(0.22,1,0.36,1)_both]"
const ROW =
  "group flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 border-b px-1 py-4 text-left text-[clamp(19px,2.2vw,30px)] leading-tight tracking-[-0.02em] transition-colors duration-300 hover:bg-muted/70 hover:px-4 focus-visible:bg-muted/70 focus-visible:outline-none md:py-5"

/** «Подбор света»: a step-by-step quiz that ends in a recommendation and a lead form. */
export function Quiz() {
  const [step, setStep] = React.useState(0)
  const [answers, setAnswers] = React.useState<QuizAnswers>({})
  const started = React.useRef(false)
  const rootRef = React.useRef<HTMLElement>(null)
  const done = step >= TOTAL

  const goTo = (next: number) => {
    setStep(next)
    // keep the section's top in view when the content height changes (phones)
    const top = rootRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) rootRef.current?.scrollIntoView({ block: "start" })
  }

  const answer = (id: string, value: string) => {
    if (!started.current) {
      started.current = true
      reachGoal("quiz_open")
    }
    setAnswers((prev) => ({ ...prev, [id]: value }))
    goTo(step + 1)
  }

  const restart = () => {
    setAnswers({})
    goTo(0)
  }

  return (
    <section ref={rootRef} id="podbor" aria-labelledby="podbor-title" className="scroll-mt-4 border-t px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1100px]">
        <p className="eyebrow mb-6 text-muted-foreground">Подбор света</p>
        <h2 id="podbor-title" className="max-w-3xl text-[clamp(30px,4vw,58px)] leading-[1.02] font-medium tracking-[-0.04em]">
          Подберём живой свет <span className="font-serif font-normal text-primary italic">из дерева</span> под ваше пространство
        </h2>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{TOTAL} вопросов — и мы подскажем модель и комплектацию.</p>

        <div className="mt-10 md:mt-14">
          <div className="mb-6 flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
            {done ? <span>Готово</span> : <span aria-live="polite">Вопрос {step + 1} из {TOTAL}</span>}
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-foreground">
                <ArrowLeft className="size-3.5" /> Назад
              </button>
            )}
          </div>
          <div
            role="progressbar"
            aria-label="Прогресс подбора"
            aria-valuemin={0}
            aria-valuemax={TOTAL}
            aria-valuenow={Math.min(step, TOTAL)}
            className="mb-8 h-px w-full bg-border md:mb-10"
          >
            <div className="h-[3px] -translate-y-px rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${(Math.min(step, TOTAL) / TOTAL) * 100}%` }} />
          </div>

          <div key={step} className={STEP_ANIMATION}>
            {done ? <QuizResult answers={answers} onRestart={restart} /> : <QuestionStep step={QUIZ_STEPS[step]} onAnswer={(value) => answer(QUIZ_STEPS[step].id, value)} />}
          </div>
        </div>
      </div>
    </section>
  )
}

function QuestionStep({ step, onAnswer }: { step: QuizStep; onAnswer: (value: string) => void }) {
  const [custom, setCustom] = React.useState(false)
  const [value, setValue] = React.useState("")
  const number = Number.parseFloat(value.replace(",", "."))
  const valid = Number.isFinite(number) && number > 0 && number <= MAX_AREA

  const submitCustom = (e: React.FormEvent) => {
    e.preventDefault()
    if (valid && step.customNumber) onAnswer(`${Math.round(number)} ${step.customNumber.unit}`)
  }

  return (
    <div>
      <h3 className="mb-2 text-[clamp(22px,2.6vw,34px)] leading-tight font-medium tracking-[-0.03em]">{step.question}</h3>
      {step.hint && <p className="mb-4 max-w-xl text-sm leading-relaxed text-muted-foreground">{step.hint}</p>}
      <div className="mt-4 border-t">
        {step.options.map((option) => (
          <button key={option} type="button" onClick={() => onAnswer(option)} className={ROW}>
            {option}
            <ArrowRight className="size-5 shrink-0 text-primary opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-60" />
          </button>
        ))}
        {step.customNumber &&
          (custom ? (
            <form onSubmit={submitCustom} className="flex flex-wrap items-center gap-3 border-b px-1 py-4">
              <label className="sr-only" htmlFor="quiz-custom">
                {step.customNumber.label}, {step.customNumber.unit}
              </label>
              <Input
                id="quiz-custom"
                autoFocus
                type="number"
                inputMode="decimal"
                min={1}
                max={MAX_AREA}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={`Например, 18 ${step.customNumber.unit}`}
                className="max-w-56"
              />
              <Button type="submit" variant="primary" size="lg" disabled={!valid}>
                Далее <ArrowRight />
              </Button>
            </form>
          ) : (
            <button type="button" onClick={() => setCustom(true)} className={ROW}>
              {step.customNumber.label}
              <ArrowRight className="size-5 shrink-0 text-primary opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100 max-md:opacity-60" />
            </button>
          ))}
      </div>
    </div>
  )
}

function QuizResult({ answers, onRestart }: { answers: QuizAnswers; onRestart: () => void }) {
  const lamps = recommendLamps(answers)
  const edition = recommendEdition(answers)
  const area = answers.size?.startsWith("Квадратный") ? null : areaHint(answers.area)
  const outdoor = answers.place === "Улица"
  const lines = quizAnswerLines(answers)

  return (
    <div>
      <h3 className="mb-3 text-[clamp(24px,3vw,40px)] leading-tight font-medium tracking-[-0.03em]">Что мы вам рекомендуем</h3>
      {outdoor && (
        <p className="mb-5 max-w-2xl rounded-lg border border-primary/40 bg-muted/60 p-4 text-[15px] leading-relaxed">
          Уличные светильники мы делаем индивидуально: условия эксплуатации у каждого места свои. Мастер уточнит детали и предложит решение под вашу задачу, а варианты ниже — отправная точка по форме и материалу.
        </p>
      )}
      <ul className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {lamps.map((p) => (
          <LampPick key={p.slug} product={p} />
        ))}
      </ul>
      <div className="mt-8 max-w-2xl space-y-3 text-[15px] leading-relaxed">
        <p>
          <strong className="font-semibold">Комплектация:</strong> {edition}. Пульт входит в комплект, а для управления голосом есть комплектация «Умный дом · Алиса».
        </p>
        {answers.warmth && !answers.warmth.startsWith("Регулировка") && (
          <p>
            <strong className="font-semibold">Теплота света:</strong> вы выбрали «{answers.warmth}». Мастер подтвердит, как её получить, а при сомнениях подойдёт модель с регулировкой теплоты.
          </p>
        )}
        {area && <p>{area}</p>}
        <p className="text-muted-foreground">
          Это рекомендация, а не окончательный расчёт: стоимость и точную комплектацию мастер назовёт после уточнения деталей. Подробнее о{" "}
          <a href="/materialy/" className="text-primary underline underline-offset-4">
            материалах
          </a>{" "}
          и{" "}
          <a href="/zakazy/" className="text-primary underline underline-offset-4">
            индивидуальных заказах
          </a>
          .
        </p>
      </div>
      <LeadForm lines={lines} onRestart={onRestart} />
    </div>
  )
}

function LampPick({ product }: { product: Product }) {
  return (
    <li className="group relative">
      <img src={productImage(product.slug, 1)} alt={`${product.title} — ${product.type.toLowerCase()}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
      <h4 className="mt-3 font-serif text-[20px] leading-tight">
        <a href={productHref(product.slug)} className="after:absolute after:inset-0 after:content-['']">
          {product.title}
        </a>
      </h4>
      <p className="mt-1 text-sm text-muted-foreground">{product.finish ?? product.type}</p>
    </li>
  )
}

function LeadForm({ lines, onRestart }: { lines: Lead["quiz"]; onRestart: () => void }) {
  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [comment, setComment] = React.useState("")
  const [consent, setConsent] = React.useState(false)
  const [website, setWebsite] = React.useState("")
  const [touched, setTouched] = React.useState(false)
  const [status, setStatus] = React.useState<Status>("idle")
  const [lastLead, setLastLead] = React.useState<Lead | null>(null)

  const errors = {
    name: name.trim().length < 2 ? "Как к вам обращаться?" : null,
    phone: !isValidPhone(phone) ? "Укажите телефон, например +7 900 000-00-00" : null,
    consent: !consent ? "Нужно согласие на обработку данных" : null,
  }
  const hasErrors = Object.values(errors).some(Boolean)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (hasErrors || status === "sending") return
    const lead: Lead = { name, phone, comment, items: [], quiz: lines }
    setLastLead(lead)
    setStatus("sending")
    const sent = await sendLead(lead, website)
    setStatus(sent ? "sent" : "failed")
    if (sent) reachGoal("quiz_submit")
  }

  if (status === "sent" || status === "failed") {
    return (
      <div className="mt-12 rounded-2xl border bg-muted/50 p-6 text-center md:p-10" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/15 text-primary">{status === "sent" ? <Check className="size-6" /> : <Send className="size-6" />}</span>
        <h4 className="mt-5 font-serif text-3xl">{status === "sent" ? "Заявка отправлена" : "Не удалось отправить"}</h4>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          {status === "sent" ? "Спасибо! Мы получили ваши ответы и скоро свяжемся с вами." : "Заявка не дошла. Отправьте её в мессенджер или на почту — ответы уже подставлены."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {status === "failed" && lastLead && (
            <>
              <Button variant="primary" asChild>
                <a href={whatsappHref(buildLeadMessage(lastLead))} target="_blank" rel="noopener noreferrer">
                  Открыть WhatsApp
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={mailtoHref("Подбор света с сайта Черников Бюро", buildLeadMessage(lastLead))}>Написать на почту</a>
              </Button>
              <Button variant="ghost" onClick={() => setStatus("idle")}>
                Вернуться к форме
              </Button>
            </>
          )}
          {status === "sent" && (
            <Button variant="outline" onClick={onRestart}>
              Подобрать ещё раз
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-12 max-w-2xl space-y-5 rounded-2xl border bg-muted/40 p-6 md:p-9">
      <h4 className="font-serif text-2xl md:text-3xl">Отправить подбор мастеру</h4>
      <p className="text-sm text-muted-foreground">Оставьте контакты — свяжемся, уточним детали и назовём стоимость. Ваши ответы мы приложим к заявке.</p>
      {/* hidden from people; bots fill it in and lead.php then drops the request */}
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      <Field label="Имя" error={touched ? errors.name : null}>
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" placeholder="Анна" aria-invalid={touched && !!errors.name} />
      </Field>
      <Field label="Телефон" error={touched ? errors.phone : null}>
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 900 000-00-00" aria-invalid={touched && !!errors.phone} />
      </Field>
      <Field label="Комментарий (необязательно)">
        <Textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="Например: высота потолка 2,7 м, над обеденным столом" />
      </Field>
      <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted-foreground">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--primary)]" />
        <span>
          Согласен на{" "}
          <a href={LEGAL.personalDataHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
            обработку персональных данных
          </a>{" "}
          и с{" "}
          <a href={LEGAL.privacyHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
            политикой конфиденциальности
          </a>
        </span>
      </label>
      {touched && errors.consent && <p className="text-[13px] text-destructive">{errors.consent}</p>}
      <div className={cn("flex flex-col gap-3 sm:flex-row")}>
        <Button type="submit" variant="primary" size="lg" className="sm:flex-1" disabled={status === "sending"}>
          <Send /> {status === "sending" ? "Отправляем…" : "Отправить заявку"}
        </Button>
        <Button variant="outline" size="lg" className="sm:flex-1" asChild>
          <a href={MAX_HREF} target="_blank" rel="noopener noreferrer">
            <MessageCircle /> Обсудить в MAX
          </a>
        </Button>
      </div>
      <button type="button" onClick={onRestart} className="cursor-pointer text-sm text-muted-foreground underline-offset-4 hover:underline">
        Пройти подбор заново
      </button>
    </form>
  )
}

function Field({ label, error, children }: { label: string; error?: string | null; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] text-destructive">{error}</span>}
    </label>
  )
}
