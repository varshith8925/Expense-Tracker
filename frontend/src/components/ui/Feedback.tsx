import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, LoaderCircle, XCircle } from 'lucide-react'

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'
}) {
  const tones = {
    neutral: 'bg-[#f2f3ef] text-[#687386]',
    success: 'bg-[#e9f0e9] text-[#16866a]',
    warning: 'bg-[#f5efe1] text-[#9a742e]',
    danger: 'bg-[#f6eaea] text-[#b44d4d]',
    info: 'bg-[#edf1f4] text-[#506778]',
  }
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>
}

export function Avatar({ name, size = 'md', src }: { name: string; size?: 'sm' | 'md' | 'lg'; src?: string }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base' }
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  return src ? (
    <img className={`${sizes[size]} rounded-full object-cover`} src={src} alt={name} />
  ) : (
    <span className={`${sizes[size]} inline-flex items-center justify-center rounded-full bg-[#ececff] font-bold text-[#5656c6]`} aria-label={name}>
      {initials}
    </span>
  )
}

export function Alert({ title, children, tone = 'info' }: { title?: string; children: ReactNode; tone?: 'info' | 'success' | 'warning' | 'danger' }) {
  const tones = {
    info: ['border-blue-200 bg-blue-50 text-blue-800', Info],
    success: ['border-emerald-200 bg-emerald-50 text-emerald-800', CheckCircle2],
    warning: ['border-amber-200 bg-amber-50 text-amber-800', AlertCircle],
    danger: ['border-red-200 bg-red-50 text-red-800', XCircle],
  } as const
  const [style, Icon] = tones[tone]
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${style}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="text-sm">
        {title && <p className="font-bold">{title}</p>}
        <div className="mt-0.5 opacity-90">{children}</div>
      </div>
    </div>
  )
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 text-sm text-slate-500" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin" />
      {label}
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />
}

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">{icon}</div>
      <h3 className="font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
