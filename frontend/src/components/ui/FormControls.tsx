import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const fieldClass =
  'w-full rounded-md border border-[#d9ddd5] bg-white px-3.5 text-[#17211d] outline-none transition placeholder:text-[#a0a69f] focus:border-[#174c3c] focus:ring-2 focus:ring-[#174c3c]/10 dark:border-[#2d3a32] dark:bg-[#18231d] dark:text-[#f1f4ef]'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  return (
    <label className="block" htmlFor={id}>
      {label && <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>}
      <input id={id} className={`${fieldClass} h-11 ${className}`} {...props} />
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

export function Select({ label, error, id, className = '', children, ...props }: SelectProps) {
  return (
    <label className="block" htmlFor={id}>
      {label && <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>}
      <select id={id} className={`${fieldClass} h-11 ${className}`} {...props}>{children}</select>
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, id, className = '', ...props }: TextareaProps) {
  return (
    <label className="block" htmlFor={id}>
      {label && <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>}
      <textarea id={id} className={`${fieldClass} min-h-24 resize-y py-3 ${className}`} {...props} />
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  )
}
