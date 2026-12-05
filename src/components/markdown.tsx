import { marked } from "marked"

import { cn } from "@/lib/utils"

/**
 * Renders markdown written in the CMS. The text comes from the repository (only people with write
 * access can change it), so it is trusted and not sanitised.
 */
export function Markdown({ source, className }: { source: string; className?: string }) {
  const html = marked.parse(source, { async: false })
  return <div className={cn("prose-cb", className)} dangerouslySetInnerHTML={{ __html: html }} />
}
