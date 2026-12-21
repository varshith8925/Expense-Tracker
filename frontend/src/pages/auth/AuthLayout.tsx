import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { ThemeToggle } from '../../components/ThemeToggle'

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <main className="relative min-h-screen bg-[#f7f6f2] text-[#17211d] dark:bg-[#101713] dark:text-[#f1f4ef]">
      <header className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#174c3c] text-[13px] font-bold text-white">S</span>
          <span className="text-[17px] font-semibold tracking-[-0.02em]">SettleUp</span>
        </Link>
        <ThemeToggle />
      </header>
      <section className="mx-auto flex max-w-[1180px] items-start justify-center px-5 pb-16 pt-12 sm:px-8 sm:pt-20">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 grid h-10 w-10 place-items-center rounded-full border border-[#dfe4dc] text-[#174c3c] dark:border-[#2d3a32] dark:text-[#80b79a]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="text-4xl font-medium leading-tight tracking-[-0.04em]">{title}</h1>
          <p className="mt-3 text-[15px] leading-6 text-[#777d78] dark:text-[#a4b0a6]">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  )
}
