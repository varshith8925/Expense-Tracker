import { Eye } from 'lucide-react'
import { Badge, Button, Table } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { WalletTransaction } from '../walletTypes'

export function TransactionTable({
  transactions,
  onView,
}: {
  transactions: WalletTransaction[]
  onView: (transaction: WalletTransaction) => void
}) {
  return (
    <Table headers={['Transaction', 'Type', 'Direction', 'Counterparty', 'Amount', 'Status', 'Date', '']}>
      {transactions.map((transaction) => (
        <tr key={transaction.transactionId} className="border-b border-[var(--border)] last:border-0">
          <td className="px-5 py-4 font-mono text-xs text-slate-600">{transaction.transactionId}</td>
          <td className="px-5 py-4"><Badge tone="neutral">{transaction.type}</Badge></td>
          <td className="px-5 py-4"><Badge tone={transaction.direction === 'DEBIT' ? 'danger' : 'success'}>{transaction.direction}</Badge></td>
          <td className="px-5 py-4 font-medium">{transaction.counterpartyName}</td>
          <td className="px-5 py-4 font-extrabold">{formatMoneyInr(transaction.amount)}</td>
          <td className="px-5 py-4"><Badge tone={transaction.status === 'SUCCESS' ? 'success' : 'danger'}>{transaction.status}</Badge></td>
          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">{transaction.transactionDate}</td>
          <td className="px-5 py-4"><Button variant="ghost" size="sm" onClick={() => onView(transaction)} aria-label="View transaction"><Eye className="h-4 w-4" /></Button></td>
        </tr>
      ))}
    </Table>
  )
}
