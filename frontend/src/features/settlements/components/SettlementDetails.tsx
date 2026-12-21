import { Badge, Modal } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { Settlement } from '../settlementTypes'

export function SettlementDetails({ open, settlement, onClose }: { open: boolean; settlement: Settlement | null; onClose: () => void }) {
  if (!settlement) return null
  return (
    <Modal open={open} title="Settlement details" onClose={onClose}>
      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-400">Amount</dt><dd className="mt-1 text-xl font-extrabold">{formatMoneyInr(settlement.amount)}</dd></div>
        <div><dt className="text-slate-400">Status</dt><dd className="mt-1">{settlement.status ? <Badge tone="success">{settlement.status}</Badge> : <Badge tone="neutral">Not provided</Badge>}</dd></div>
        <div><dt className="text-slate-400">Paid by</dt><dd className="mt-1 font-bold">{settlement.paidByName ?? settlement.paidBy}</dd></div>
        <div><dt className="text-slate-400">Received by</dt><dd className="mt-1 font-bold">{settlement.receivedByName ?? settlement.receivedBy}</dd></div>
        <div><dt className="text-slate-400">Payment method</dt><dd className="mt-1 font-bold">{settlement.paymentMethod}</dd></div>
        <div><dt className="text-slate-400">Payment date</dt><dd className="mt-1 font-bold">{settlement.paymentDate}</dd></div>
        {settlement.transactionReference !== undefined && <div className="sm:col-span-2"><dt className="text-slate-400">Transaction reference</dt><dd className="mt-1 font-bold">{settlement.transactionReference || 'None'}</dd></div>}
        {settlement.notes !== undefined && <div className="sm:col-span-2"><dt className="text-slate-400">Notes</dt><dd className="mt-1 font-bold">{settlement.notes || 'None'}</dd></div>}
      </dl>
    </Modal>
  )
}
