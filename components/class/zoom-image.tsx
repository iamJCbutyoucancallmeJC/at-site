"use client"
// A lesson photo that opens bigger on a tap (walkthrough finding A1, 12/17).
// Inline it is the column's width. Tapped on a laptop it fills the screen, and a
// second tap goes to the file's own width (1400px); on a phone it opens straight
// at 1400px with the tapped spot centred, so Amy's handwriting reads. Escape, the Close button or a tap outside the
// photo closes it. Pinch zoom still works on top of this.

import { useEffect, useLayoutEffect, useRef, useState } from "react"

export default function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false)
  const [big, setBig] = useState(false)
  const at = useRef({ x: 0.5, y: 0.5 })
  const pane = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeBtn.current?.focus()
    const back = opener.current
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
      back?.focus()
    }
  }, [open])

  // After zooming in, scroll so the spot that was tapped sits mid-screen.
  useLayoutEffect(() => {
    const el = pane.current
    if (!el || !big || !open) return
    el.scrollLeft = at.current.x * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = at.current.y * el.scrollHeight - el.clientHeight / 2
  }, [big, open])

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={(e) => {
          // On a phone the fitted view is no bigger than the inline photo, so
          // it opens at full size on the spot that was tapped.
          const r = e.currentTarget.getBoundingClientRect()
          at.current = { x: (e.clientX - r.left) / r.width || 0.5, y: (e.clientY - r.top) / r.height || 0.5 }
          setBig(window.innerWidth < 768)
          setOpen(true)
        }}
        className="mt-6 relative block w-full cursor-zoom-in text-left"
        aria-label={`Open bigger: ${alt}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" className="w-full h-auto rounded-sm" />
        <span
          aria-hidden
          className="absolute bottom-3 right-3 rounded-full px-3 py-1 text-[12px] font-semibold"
          style={{ background: "rgba(255,255,255,0.9)", color: "var(--color-ink)" }}
        >
          <span className="md:hidden">Tap</span>
          <span className="hidden md:inline">Click</span> to enlarge
        </span>
      </button>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-[100]"
          style={{ background: "rgba(20,20,20,0.97)" }}
          onClick={() => setOpen(false)}
        >
          <div ref={pane} className="absolute inset-0 overflow-auto">
            <div className={big ? "inline-block" : "min-h-full flex items-center justify-center p-3 md:p-8"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                onClick={(e) => {
                  e.stopPropagation()
                  const r = e.currentTarget.getBoundingClientRect()
                  at.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
                  setBig((b) => !b)
                }}
                className={big ? "block max-w-none cursor-zoom-out" : "block max-w-full w-auto h-auto cursor-zoom-in"}
                style={big ? { width: 1400 } : { maxHeight: "calc(100dvh - 7rem)" }}
              />
            </div>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={() => setOpen(false)}
            className="fixed top-3 right-3 rounded-full px-4 py-2 text-[14px] font-semibold"
            style={{ background: "var(--color-white)", color: "var(--color-ink)", boxShadow: "0 2px 10px rgba(0,0,0,0.35)" }}
          >
            Close
          </button>
          <p className="fixed bottom-4 left-0 right-0 text-center pointer-events-none">
            <span className="inline-block rounded-full px-4 py-1.5 text-[13px]" style={{ background: "rgba(20,20,20,0.8)", color: "var(--color-white)" }}>
              {big ? "Drag to look around. Tap the photo to fit it back." : "Tap the photo to see it full size."}
            </span>
          </p>
        </div>
      ) : null}
    </>
  )
}
