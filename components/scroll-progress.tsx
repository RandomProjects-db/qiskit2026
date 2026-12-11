'use client'

import { useEffect, useRef } from 'react'

/**
 * Thin bar fixed to the top of the viewport that fills as the page scrolls.
 * Uses transform: scaleX (composite-only) and one requestAnimationFrame per
 * scroll burst, so it stays smooth without touching layout.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const root = document.documentElement
      const max = root.scrollHeight - root.clientHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // The page height changes as sections load and accordions open.
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]"
    >
      <div
        ref={bar}
        className="h-full origin-left bg-pink"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
