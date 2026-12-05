import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"

export const QUIZ_CTA_TEXT = "Подобрать живой свет из дерева вам"

export function QuizCta({ variant = "ember", size = "lg" }: { variant?: "ember" | "primary" | "night"; size?: "lg" | "default" }) {
  return (
    // the long label wraps on narrow phones instead of running off the screen
    <Button variant={variant} size={size} asChild className="h-auto min-h-11 max-w-full py-3 text-center whitespace-normal">
      <a href="/podbor/">
        {QUIZ_CTA_TEXT} <ArrowRight />
      </a>
    </Button>
  )
}
