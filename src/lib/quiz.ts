import { PRODUCTS, type Product } from "@/data/products"

export interface QuizStep {
  id: string
  question: string
  options: readonly string[]
  hint?: string
  /** adds a "Свой вариант" row with a number input */
  customNumber?: { label: string; unit: string }
}

export const QUIZ_STEPS: readonly QuizStep[] = [
  { id: "place", question: "Где будете использовать?", options: ["Улица", "Помещение"] },
  {
    id: "area",
    question: "Какую площадь нужно осветить?",
    options: ["10 м²", "15 м²", "20 м²", "25 м²"],
    customNumber: { label: "Свой вариант", unit: "м²" },
  },
  {
    id: "warmth",
    question: "Какую теплоту света хотите?",
    options: ["2700 K — тёплый", "4000 K — нейтральный", "6000 K — холодный", "Регулировка теплоты"],
  },
  {
    id: "remote",
    question: "Нужно дистанционное управление?",
    options: ["Да", "Нет"],
    hint: "Пульт входит в комплект светильника, а в старшей комплектации свет можно включать голосом через умный дом с Алисой.",
  },
  { id: "material", question: "Какой материал вам ближе?", options: ["Фанера", "Шпон дуба", "Чёрный", "Пока не знаю"] },
  { id: "color", question: "Какой цвет или оттенок?", options: ["Натуральный светлый", "Тёмный дуб", "Чёрный", "Не знаю"] },
  {
    id: "size",
    question: "Какой размер или форма?",
    options: ["Линейный 800 мм", "Линейный 1000 мм", "Линейный 1200 мм", "Квадратный (Mid Century Square)", "Подскажите"],
  },
]

export type QuizAnswers = Readonly<Record<string, string>>

export interface QuizAnswerLine {
  question: string
  answer: string
}

export const quizAnswerLines = (answers: QuizAnswers): QuizAnswerLine[] =>
  QUIZ_STEPS.filter((s) => answers[s.id]).map((s) => ({ question: s.question, answer: answers[s.id] }))

const SQUARE_SLUG = "mid-century-square"
const MAX_RECOMMENDED = 3

/** How well a lamp matches the answers: higher is closer; a lamp of the wrong shape is dropped. */
function score(p: Product, a: QuizAnswers): number | null {
  const finish = (p.finish ?? "").toLowerCase()
  const black = finish.includes("чёрн")
  let points = 0

  const size = a.size ?? ""
  if (size.startsWith("Квадратный")) {
    if (p.slug !== SQUARE_SLUG) return null
    points += 10
  } else if (size.startsWith("Линейный")) {
    if (p.slug === SQUARE_SLUG) return null
    if (size.includes(String(p.lengthMm))) points += 4
  }

  if (a.material === "Фанера" && finish.startsWith("фанера")) points += 3
  if (a.material === "Шпон дуба" && finish.startsWith("шпон дуба")) points += 3
  if (a.material === "Чёрный" && black) points += 3

  const dark = finish.includes("тон 63")
  const natural = finish !== "" && !black && !dark
  const colorMatch = { "Чёрный": black, "Тёмный дуб": dark, "Натуральный светлый": natural }[a.color ?? ""]
  // a clear colour choice rewards matching lamps and pushes the others down
  if (colorMatch !== undefined) points += colorMatch ? 3 : -3
  return points
}

/** Up to three catalog lamps closest to the answers, best first (ties keep catalog order). */
export function recommendLamps(answers: QuizAnswers): Product[] {
  return PRODUCTS.filter((p) => p.kind === "lamp")
    .map((product, index) => ({ product, index, points: score(product, answers) }))
    .filter((r): r is { product: Product; index: number; points: number } => r.points !== null)
    .sort((x, y) => y.points - x.points || x.index - y.index)
    .slice(0, MAX_RECOMMENDED)
    .map((r) => r.product)
}

/** The edition worth asking about, from the remote-control and warmth answers. */
export function recommendEdition(answers: QuizAnswers): string {
  if (answers.warmth === "Регулировка теплоты") return "Яркость и теплота света"
  if (answers.remote === "Да") return "Базовая или с регулировкой яркости"
  return "Базовая"
}

/** Lamps to cover an area: a rough rule of thumb of one linear lamp per ~11 m², never a promise. */
export function areaHint(areaText: string | undefined): string | null {
  const area = Number.parseFloat((areaText ?? "").replace(",", "."))
  if (!Number.isFinite(area) || area <= 0) return null
  const count = Math.max(1, Math.ceil(area / 11))
  const lamps = count === 1 ? "одного линейного светильника" : count === 2 ? "двух линейных светильников" : `${count} линейных светильников`
  return `Для ~${Math.round(area)} м² обычно хватает ${lamps} 1000 мм. Это ориентир: точное количество подскажет мастер с учётом высоты потолка и планировки.`
}

export const MAX_AREA = 500
