"use client"

import { Suspense, useEffect, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"

function NavigationProgressInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [navigating, setNavigating] = useState(false)

  useEffect(() => {
    setNavigating(false)
  }, [pathname, searchParams])

  useEffect(() => {
    if (!navigating) return
    const timer = window.setTimeout(() => setNavigating(false), 8000)
    return () => window.clearTimeout(timer)
  }, [navigating])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      const target = e.target as HTMLElement | null
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null
      if (!anchor) return
      const href = anchor.getAttribute("href") || ""
      if (!href.startsWith("/") || href.startsWith("//") || anchor.target === "_blank") return
      const currentFull = `${window.location.pathname}${window.location.search}`
      if (href === currentFull || href.startsWith("#")) return
      setNavigating(true)
    }

    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  if (!navigating) return null

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[100] h-1 bg-[#E2E8F0]/70 overflow-hidden pointer-events-none"
      role="progressbar"
      aria-label="Loading page"
    >
      <div className="h-full w-2/3 bg-[#008C95] animate-pulse transition-all duration-300" />
    </div>
  )
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  )
}
