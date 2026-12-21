import { Badge, Modal } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { WalletTransaction } from '../walletTypes'

export function TransactionDetails({
  open,
  transaction,
  onClose,
}: {
  open: boolean
  transaction: WalletTransaction | null
  onClose: () => void
}) {
  if (!transaction) return null
  return (
    <Modal open={open} title="Transaction details" onClose={onClose}>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="sm:col-span-2"><dt className="text-slate-400">Transaction ID</dt><dd className="mt-1 break-all font-mono font-bold">{transaction.transactionId}</dd></div>
        <div><dt className="text-slate-400">Amount</dt><dd className="mt-1 text-xl font-extrabold">{formatMoneyInr(transaction.amount)}</dd></div>
        <div><dt className="text-slate-400">Status</dt><dd className="mt-1"><Badge tone={transaction.status === 'SUCCESS' ? 'success' : 'danger'}>{transaction.status}</Badge></dd></div>
        <div><dt className="text-slate-400">Type</dt><dd className="mt-1 font-bold">{transaction.type}</dd></div>
        <div><dt className="text-slate-400">Direction</dt><dd className="mt-1 font-bold">{transaction.direction}</dd></div>
        <div><dt className="text-slate-400">Counterparty</dt><dd className="mt-1 font-bold">{transaction.counterpartyName}</dd></div>
        <div><dt className="text-slate-400">Date</dt><dd className="mt-1 font-bold">{transaction.transactionDate}</dd></div>
      </dl>
    </Modal>
  )
}
