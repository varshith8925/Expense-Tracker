import { WalletCards } from 'lucide-react'
import { Badge, Card } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { Wallet } from '../walletTypes'

export function WalletBalanceCard({ wallet, onSend }: { wallet: Wallet | null; onSend: () => void }) {
  return (
    <Card className="overflow-hidden">
      <div className="bg-[#174c3c] p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-white/70">Available wallet balance</p>
            <p className="mt-3 font-mono text-4xl font-semibold tracking-[-0.04em] tabular-nums">{wallet ? formatMoneyInr(wallet.balance) : '₹0.00'}</p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20"><WalletCards className="h-5 w-5" /></span>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge tone={wallet?.status === 'ACTIVE' ? 'success' : 'danger'}>{wallet?.status ?? 'UNKNOWN'}</Badge>
            <span className="text-sm text-white/70">{wallet?.currency ?? 'INR'}</span>
          </div>
          <button
            disabled={!wallet || wallet.status !== 'ACTIVE'}
            onClick={onSend}
            className="rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#174c3c] transition hover:bg-[#e9f0e9] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send money
          </button>
        </div>
      </div>
      <div className="px-6 py-4 text-sm text-slate-500">
        SettleUp Wallet uses simulated internal credits. It does not transfer actual money between bank accounts.
      </div>
    </Card>
  )
}
