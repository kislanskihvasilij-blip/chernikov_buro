import * as React from "react"

import { ProductDialogProvider, preloadProductDialog } from "@/components/sections/product-dialog"
import { RequestToast } from "@/components/sections/request-toast"
import { SiteHeader, preloadMobileMenu } from "@/components/sections/site-header"
import { RequestProvider, useRequest } from "@/lib/request-store"
import { SmoothScroll } from "@/lib/smooth-scroll"
import type { RouteDef } from "@/routes"
import NotFoundPage from "@/pages/not-found"

const SiteFooter = React.lazy(() => import("@/components/sections/site-footer").then((m) => ({ default: m.SiteFooter })))
const loadRequestSheet = () => import("@/components/sections/request-sheet")
const RequestSheet = React.lazy(() => loadRequestSheet().then((m) => ({ default: m.RequestSheet })))

/** Mounts the request drawer the first time it is opened, then keeps it for its close animation. */
function LazyRequestSheet() {
  const { isOpen } = useRequest()
  const [mounted, setMounted] = React.useState(false)
  if (isOpen && !mounted) setMounted(true)
  if (!mounted) return null
  return (
    <React.Suspense fallback={null}>
      <RequestSheet />
    </React.Suspense>
  )
}

/** Fetches the on-click chunks (dialogs, drawers) once the browser has nothing better to do. */
function useIdlePreload() {
  React.useEffect(() => {
    const preload = () => {
      preloadProductDialog()
      preloadMobileMenu()
      void loadRequestSheet()
    }
    // Safari has no requestIdleCallback: fall back to a plain delay
    const requestIdle = window.requestIdleCallback as typeof window.requestIdleCallback | undefined
    if (requestIdle) {
      const id = requestIdle(preload, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(preload, 2500)
    return () => window.clearTimeout(id)
  }, [])
}

/** Header, page, footer and the shared drawers; the page itself comes from the route table. */
export default function App({ route }: { route: RouteDef | null }) {
  useIdlePreload()
  return (
    <SmoothScroll>
      <RequestProvider>
        <ProductDialogProvider>
          <SiteHeader />
          <React.Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>{route ? route.element : <NotFoundPage />}</React.Suspense>
          <React.Suspense fallback={null}>
            <SiteFooter />
          </React.Suspense>
          <LazyRequestSheet />
          <RequestToast />
        </ProductDialogProvider>
      </RequestProvider>
    </SmoothScroll>
  )
}
