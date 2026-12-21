import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  action?: ReactNode
}

export function Card({ title, action, className = '', children, ...props }: CardProps) {
  return (
    <section
      className={`border border-[var(--border)] bg-[var(--surface)] ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-5 pt-5">
          {typeof title === 'string' ? <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h2> : title}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
