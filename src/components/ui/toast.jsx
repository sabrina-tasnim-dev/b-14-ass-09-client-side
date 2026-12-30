"use client"

import { useEffect, useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react"

// Tiny event-driven toast: any client code calls showToast(message) and the
// single <ToastViewport /> mounted in the root layout renders it. No
// context provider is needed, so it also works across nested layouts.
const TOAST_EVENT = "fixmate:toast"
const TOAST_DURATION_MS = 5000

const TONES = {
  info: { Icon: Info, iconClass: "bg-navy/10 text-navy" },
  success: { Icon: CheckCircle2, iconClass: "bg-teal-light text-teal" },
  error: { Icon: AlertTriangle, iconClass: "bg-danger/10 text-danger" },
}

let toastSequence = 0

export function showToast(message, { tone = "info" } = {}) {
  if (typeof window === "undefined") return
  if (typeof message !== "string" || message.trim() === "") return

  toastSequence += 1
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: {
        id: `toast-${toastSequence}`,
        message,
        tone: TONES[tone] ? tone : "info",
      },
    })
  )
}

export default function ToastViewport() {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())

  useEffect(() => {
    const timers = timersRef.current

    function handleToast(event) {
      const { id, message, tone } = event.detail ?? {}
      if (!id || !message) return

      setToasts((current) => [
        ...current.filter((toast) => toast.id !== id),
        { id, message, tone },
      ])

      const timer = setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
        timersRef.current.delete(id)
      }, TOAST_DURATION_MS)

      timersRef.current.set(id, timer)
    }

    window.addEventListener(TOAST_EVENT, handleToast)

    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast)
      for (const timer of timers.values()) {
        clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  function dismiss(id) {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }

  if (toasts.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const { Icon, iconClass } = TONES[toast.tone] ?? TONES.info

        return (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-[0_8px_24px_rgba(36,59,83,0.14)]"
          >
            <span
              className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${iconClass}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <p className="flex-1 text-sm leading-relaxed break-words text-navy">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="-mr-1 rounded p-1 text-ash transition-colors hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
