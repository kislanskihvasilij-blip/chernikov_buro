import { MAX_HREF } from "@/data/site"

const COUNTER_ID = 112114562

declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void
  }
}

/** Sends a Yandex.Metrika goal; silently does nothing when the counter is blocked or not loaded yet. */
export function reachGoal(name: string): void {
  try {
    window.ym?.(COUNTER_ID, "reachGoal", name)
  } catch {
    // analytics must never break the page
  }
}

/** One delegated listener counts every click on a MAX link, including ones added by later pages. */
export function trackMaxClicks(): void {
  document.addEventListener("click", (e) => {
    const link = e.target instanceof Element ? e.target.closest("a[href]") : null
    if (link && link.getAttribute("href") === MAX_HREF) reachGoal("max_click")
  })
}
