import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Dropdown({
  trigger,
  children,
  align = 'right',
}: {
  trigger: ReactNode
  children: ReactNode
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        {trigger}
      </button>
      {open && (
        <div className={`absolute top-[calc(100%+8px)] z-50 min-w-56 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[0_14px_40px_rgba(16,24,40,0.14)] ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {children}
        </div>
      )}
    </div>
  )
}
