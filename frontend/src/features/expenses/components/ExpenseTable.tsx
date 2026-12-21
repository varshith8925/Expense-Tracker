import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, Table } from '../../../components/ui'
import { formatMoneyInr } from '../../../utils/money'
import type { ExpenseSummary } from '../expenseTypes'

export function ExpenseTable({
  expenses,
  canEdit,
  onView,
  onEdit,
  onDelete,
}: {
  expenses: ExpenseSummary[]
  canEdit: (expense: ExpenseSummary) => boolean
  onView: (expense: ExpenseSummary) => void
  onEdit: (expense: ExpenseSummary) => void
  onDelete: (expense: ExpenseSummary) => void
}) {
  return (
    <Table headers={['Expense', 'Paid by', 'Category', 'Split', 'Date', 'Amount', 'Actions']}>
      {expenses.map((expense) => (
        <tr key={expense.id} className="border-b border-[var(--border)] last:border-0">
          <td className="px-5 py-4">
            <button className="text-left" onClick={() => onView(expense)}>
              <p className="font-bold text-slate-900 dark:text-slate-100">{expense.title}</p>
              {expense.description && <p className="mt-0.5 max-w-[240px] truncate text-xs text-slate-500">{expense.description}</p>}
            </button>
          </td>
          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{expense.paidBy.fullName}</td>
          <td className="px-5 py-4"><Badge tone="info">{expense.category}</Badge></td>
          <td className="px-5 py-4"><Badge tone="neutral">{expense.splitType}</Badge></td>
          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{expense.expenseDate}</td>
          <td className="whitespace-nowrap px-5 py-4 text-sm font-extrabold text-slate-900 dark:text-slate-100">{formatMoneyInr(expense.totalAmount)}</td>
          <td className="px-5 py-4">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => onView(expense)} aria-label={`View ${expense.title}`}><Eye className="h-4 w-4" /></Button>
              {canEdit(expense) && <Button variant="ghost" size="sm" onClick={() => onEdit(expense)} aria-label={`Edit ${expense.title}`}><Pencil className="h-4 w-4" /></Button>}
              {canEdit(expense) && <Button variant="ghost" size="sm" onClick={() => onDelete(expense)} aria-label={`Delete ${expense.title}`}><Trash2 className="h-4 w-4 text-red-500" /></Button>}
            </div>
          </td>
        </tr>
      ))}
    </Table>
  )
}
