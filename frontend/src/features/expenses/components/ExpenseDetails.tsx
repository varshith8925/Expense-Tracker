import { Badge, Modal } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { ExpenseDetail } from '../expenseTypes'

export function ExpenseDetails({
  open,
  expense,
  onClose,
}: {
  open: boolean
  expense: ExpenseDetail | null
  onClose: () => void
}) {
  if (!expense) return null
  const shares = expense.participantShares ?? expense.participants ?? expense.shares ?? []

  return (
    <Modal open={open} title="Expense details" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-950 dark:text-white">{expense.title}</h3>
            {expense.description && <p className="mt-1 text-sm text-slate-500">{expense.description}</p>}
          </div>
          <p className="text-xl font-extrabold text-slate-950 dark:text-white">{formatMoneyInr(expense.totalAmount)}</p>
        </div>
        <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/50 sm:grid-cols-2">
          <div><dt className="text-slate-400">Paid by</dt><dd className="mt-1 font-bold">{expense.paidBy.fullName}</dd></div>
          <div><dt className="text-slate-400">Category</dt><dd className="mt-1"><Badge tone="info">{expense.category}</Badge></dd></div>
          <div><dt className="text-slate-400">Split type</dt><dd className="mt-1 font-bold">{expense.splitType}</dd></div>
          <div><dt className="text-slate-400">Expense date</dt><dd className="mt-1 font-bold">{expense.expenseDate}</dd></div>
        </dl>
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Participants</p>
          {shares.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Participant share details were not returned.</p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] px-4">
              {shares.map((share, index) => (
                <div key={share.userId ?? share.id ?? index} className="flex items-center justify-between gap-3 py-3">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {share.fullName ?? share.name ?? share.userId ?? share.id ?? 'Participant'}
                  </span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {share.shareAmount ?? share.amount
                      ? formatMoneyInr(share.shareAmount ?? share.amount ?? '0')
                      : share.percentage
                        ? `${share.percentage}%`
                        : 'Share unavailable'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
