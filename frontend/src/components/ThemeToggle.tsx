import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { applyTheme, getInitialTheme } from '../utils/theme'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [dark, setDark] = useState(() => getInitialTheme() === 'dark')

  const toggleTheme = () => {
    const nextDark = !dark
    setDark(nextDark)
    applyTheme(nextDark ? 'dark' : 'light')
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-slate-500 shadow-sm transition hover:-translate-y-px hover:text-slate-900 dark:text-slate-300 dark:hover:text-white ${className}`}
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      title={dark ? 'Use light theme' : 'Use dark theme'}
    >
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  )
}
