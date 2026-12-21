import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, ReceiptText, Users } from 'lucide-react'
import { Button } from '../components/ui'
import { ThemeToggle } from '../components/ThemeToggle'

export function HomePage() {
  return (
    <main className="min-h-screen bg-[#f4f1e8] text-[#17211d] dark:bg-[#111713] dark:text-[#f1f4ef]">
      <nav className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-5 sm:px-8" aria-label="Public navigation">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-[7px] border border-[#174c3c] bg-[#174c3c] text-sm font-bold text-white">S</span>
          <span className="text-[16px] font-semibold tracking-[-0.02em]">SettleUp</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link to="/login" className="hidden h-9 items-center px-3 text-sm font-medium text-[#697168] sm:flex dark:text-[#a4b0a6]">Sign in</Link>
          <Link to="/register"><Button size="sm">Create account</Button></Link>
        </div>
      </nav>

      <section className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid border-x border-t border-[#dedfd6] dark:border-[#2d3a32] lg:grid-cols-[1fr_360px]">
          <div className="border-b border-[#dedfd6] px-6 py-9 dark:border-[#2d3a32] sm:px-10 sm:py-12 lg:border-b-0 lg:border-r">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#174c3c] dark:text-[#80b79a]">
              Group expenses, made clear
            </p>
            <h1 className="mt-5 max-w-[820px] text-[42px] font-semibold leading-[0.98] tracking-[-0.055em] sm:text-[58px] lg:text-[72px]">
              Know what is shared.
              <span className="block text-[#777d78] dark:text-[#a4b0a6]">Know what is settled.</span>
            </h1>
          </div>
          <div className="flex flex-col justify-between px-6 py-7 sm:px-8">
            <p className="max-w-[300px] text-[15px] leading-7 text-[#697168] dark:text-[#a4b0a6]">
              One place for group spending, exact balances, and repayment history.
            </p>
            <div className="mt-8 flex gap-2">
              <Link to="/register" className="flex-1 sm:flex-none">
                <Button className="w-full" size="lg" icon={<ArrowRight className="h-4 w-4" />}>Get started</Button>
              </Link>
              <Link to="/login" className="flex-1 sm:flex-none">
                <Button className="w-full" size="lg" variant="secondary">Sign in</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="border border-[#dedfd6] dark:border-[#2d3a32]">
          <div className="grid border-b border-[#dedfd6] dark:border-[#2d3a32] md:grid-cols-[240px_1fr]">
            <div className="flex items-end justify-between border-b border-[#dedfd6] px-5 py-4 dark:border-[#2d3a32] md:border-b-0 md:border-r">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#777d78]">Illustrative group</p>
                <h2 className="mt-1 text-lg font-semibold">Lisbon weekend</h2>
              </div>
              <Users className="h-4 w-4 text-[#6d9b80]" />
            </div>
            <div className="grid grid-cols-3 divide-x divide-[#dedfd6] dark:divide-[#2d3a32]">
              {[
                ['Your balance', '+₹4,260', 'text-[#16866a]'],
                ['Total expenses', '₹18,940', 'text-[#17211d] dark:text-[#f1f4ef]'],
                ['Outstanding', '₹6,720', 'text-[#b44d4d]'],
              ].map(([label, value, color]) => (
                <div key={label} className="px-4 py-4 sm:px-6">
                  <p className="text-[11px] text-[#777d78] dark:text-[#a4b0a6]">{label}</p>
                  <p className={`mt-2 font-mono text-base font-semibold tabular-nums sm:text-xl ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-[240px_1fr]">
            <aside className="grid grid-cols-2 border-b border-[#dedfd6] dark:border-[#2d3a32] md:block md:border-b-0 md:border-r">
              {[
                ['All activity', ReceiptText],
                ['People', Users],
              ].map(([label, Icon]) => (
                <div key={String(label)} className="flex items-center gap-2.5 border-r border-[#dedfd6] px-5 py-3 text-sm font-medium md:border-b md:border-r-0 dark:border-[#2d3a32]">
                  <Icon className="h-4 w-4 text-[#174c3c] dark:text-[#80b79a]" />
                  {String(label)}
                </div>
              ))}
            </aside>
            <div>
              {[
                ['Groceries', 'Maya paid', '₹2,840', 'FOOD'],
                ['Train tickets', 'Arjun paid', '₹4,320', 'TRAVEL'],
                ['Apartment', 'You paid', '₹12,480', 'RENT'],
              ].map(([title, payer, amount, category]) => (
                <div key={title} className="grid grid-cols-[1fr_auto] items-center border-b border-[#dedfd6] px-5 py-3.5 last:border-b-0 dark:border-[#2d3a32] sm:grid-cols-[1fr_140px_110px]">
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-0.5 text-xs text-[#777d78] dark:text-[#a4b0a6]">{payer}</p>
                  </div>
                  <p className="hidden text-xs text-[#777d78] sm:block">{category}</p>
                  <p className="text-right font-mono text-sm font-semibold tabular-nums">{amount}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid border-t border-[#dedfd6] dark:border-[#2d3a32] sm:grid-cols-[1fr_1fr]">
            <div className="flex items-center gap-3 px-5 py-4 sm:border-r sm:border-[#dedfd6] dark:sm:border-[#2d3a32]">
              <CircleCheck className="h-4 w-4 text-[#16866a]" />
              <p className="text-xs text-[#777d78] dark:text-[#a4b0a6]">3 settlements recorded this month</p>
            </div>
            <div className="flex items-center justify-between px-5 py-4">
              <p className="text-xs text-[#777d78] dark:text-[#a4b0a6]">Suggested next payment</p>
              <p className="font-mono text-sm font-semibold tabular-nums">Nina → Maya · ₹1,680</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
