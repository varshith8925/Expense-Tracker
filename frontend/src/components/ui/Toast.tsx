import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'

export function Toast({ title, message, onClose }: { title: string; message?: string; onClose?: () => void }) {
  const [visible, setVisible] = useState(true)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false)
      onCloseRef.current?.()
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [])

  const dismiss = () => {
    setVisible(false)
    onCloseRef.current?.()
  }

  if (!visible) return null
  return (
    <div className="fixed bottom-5 right-5 z-[80] flex w-[calc(100%-2.5rem)] max-w-sm items-start gap-3 rounded-lg border border-emerald-200 bg-[var(--surface)] p-4 shadow-[0_16px_44px_rgba(16,24,40,0.16)]" role="status">
      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
      <div className="flex-1">
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</p>
        {message && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      </div>
      <button type="button" onClick={dismiss} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="Dismiss notification">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
