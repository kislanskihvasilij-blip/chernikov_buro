import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useScrollTo } from "@/lib/smooth-scroll"

export const QUIZ_CTA_TEXT = "Подобрать живой свет из дерева вам"

/** Scrolls to the quiz on this page, or opens /#podbor from any page that has no quiz. */
export function QuizCta({ variant = "ember", size = "lg" }: { variant?: "ember" | "primary" | "night"; size?: "lg" | "default" }) {
  const scrollTo = useScrollTo()
  return (
    // the long label wraps on narrow phones instead of running off the screen
    <Button variant={variant} size={size} asChild className="h-auto min-h-11 max-w-full py-3 text-center whitespace-normal">

      <a
        href="/#podbor"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return
          e.preventDefault()
          scrollTo("#podbor")
        }}
      >
        {QUIZ_CTA_TEXT} <ArrowRight />
      </a>
    </Button>
  )
}
