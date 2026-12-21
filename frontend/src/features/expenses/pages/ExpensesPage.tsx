import { useEffect, useMemo, useState } from 'react'
import { Plus, ReceiptText } from 'lucide-react'
import { Alert, Button, Card, EmptyState, Input, Select, Skeleton, Toast, ConfirmationDialog } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import { clearExpenseFeedback, createExpense, deleteExpense, fetchExpense, fetchExpenses, updateExpense } from '../expenseSlice'
import { ExpenseCategory } from '../../../types/enums'
import type { ExpenseRequest, ExpenseSummary } from '../expenseTypes'
import { ExpenseForm } from '../components/ExpenseForm'
import { ExpenseDetails } from '../components/ExpenseDetails'
import { ExpenseTable } from '../components/ExpenseTable'
import { fetchGroupBalances } from '../../balances/balanceSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'
import { fetchGroup, fetchGroupMembers, fetchGroups } from '../../groups/groupSlice'

export function ExpensesPage({ groupId }: { groupId: string }) {
  const dispatch = useAppDispatch()
  const { page, status, mutationLoading, error, successMessage, current } =
    useAppSelector((state) => state.expenses)
  const { members } = useAppSelector((state) => state.groups)
  const authUser = useAppSelector((state) => state.auth.user)
  const isGroupAdmin = useAppSelector((state) =>
    state.groups.current?.createdBy === state.auth.user?.id ||
    state.groups.members.some((member) => member.userId === state.auth.user?.id && member.role === 'ADMIN'),
  )
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [pageNumber, setPageNumber] = useState(0)
  const [sortBy, setSortBy] = useState<'expenseDate' | 'title' | 'totalAmount'>('expenseDate')
  const [direction, setDirection] = useState<'ASC' | 'DESC'>('DESC')
  const [formOpen, setFormOpen] = useState(false)
  const [editExpense, setEditExpense] = useState<ExpenseSummary | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteExpenseItem, setDeleteExpenseItem] = useState<ExpenseSummary | null>(null)

  const refreshExpensesAndGroup = () => {
    void dispatch(fetchExpenses({
      groupId,
      filters: { page: pageNumber, size: 10, sortBy, direction, ...(category ? { category } : {}) },
    }))
    void dispatch(fetchGroupBalances(groupId))
    void dispatch(fetchGroup(groupId))
    void dispatch(fetchGroupMembers(groupId))
    void dispatch(fetchGroups())
    void dispatch(fetchDashboard())
  }

  useEffect(() => {
    if (groupId) {
      void dispatch(fetchExpenses({
        groupId,
        filters: { page: pageNumber, size: 10, sortBy, direction, ...(category ? { category } : {}) },
      }))
      void dispatch(fetchGroupBalances(groupId))
      void dispatch(fetchDashboard())
    }
  }, [dispatch, groupId, pageNumber, sortBy, direction, category])

  const filtered = useMemo(() => {
    const items = page?.content ?? []
    return items.filter((expense) => {
      const matchesSearch = expense.title.toLowerCase().includes(search.trim().toLowerCase())
      const matchesFrom = !fromDate || expense.expenseDate >= fromDate
      const matchesTo = !toDate || expense.expenseDate <= toDate
      return matchesSearch && matchesFrom && matchesTo
    })
  }, [page, search, fromDate, toDate])

  const submitExpense = (payload: ExpenseRequest) => {
    const actionPromise = editExpense
      ? dispatch(updateExpense({ expenseId: editExpense.id, payload }))
      : dispatch(createExpense({ groupId, payload }))
    void actionPromise.then((action) => {
      if ((editExpense ? updateExpense : createExpense).fulfilled.match(action)) {
        setFormOpen(false)
        setEditExpense(null)
        refreshExpensesAndGroup()
      }
    })
  }

  const openDetails = (expense: ExpenseSummary) => {
    setDetailsOpen(true)
    void dispatch(fetchExpense(expense.id))
  }

  const openEdit = (expense: ExpenseSummary) => {
    dispatch(clearExpenseFeedback())
    setEditExpense(expense)
    setFormOpen(true)
    void dispatch(fetchExpense(expense.id))
  }

  const confirmDelete = () => {
    if (!deleteExpenseItem) return
    void dispatch(deleteExpense(deleteExpenseItem.id)).then((action) => {
      if (deleteExpense.fulfilled.match(action)) {
        setDeleteExpenseItem(null)
        refreshExpensesAndGroup()
      }
    })
  }

  const matchedEditExpense = editExpense && current?.id === editExpense.id ? current : null

  return (
    <div className="mt-4">
      {error && !formOpen && !deleteExpenseItem && (
        <div className="mb-4"><Alert tone="danger" title="Expense request failed">{error.message}</Alert></div>
      )}
      {successMessage && <Toast title="Success" message={successMessage} onClose={() => dispatch(clearExpenseFeedback())} />}

      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">Expenses</h3>
          <p className="text-sm text-slate-500">Track and split group spending.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => { dispatch(clearExpenseFeedback()); setEditExpense(null); setFormOpen(true) }}>Add expense</Button>
      </div>

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <Input id="expense-search" aria-label="Search expenses" placeholder="Search title" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Select id="expense-category-filter" aria-label="Filter category" value={category} onChange={(event) => { setCategory(event.target.value); setPageNumber(0) }}>
            <option value="">All categories</option>
            {Object.values(ExpenseCategory).map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
          <Input id="expense-from-date" aria-label="From date" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          <Input id="expense-to-date" aria-label="To date" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Select id="expense-sort" aria-label="Sort field" value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)}>
              <option value="expenseDate">Date</option>
              <option value="title">Title</option>
              <option value="totalAmount">Amount</option>
            </Select>
            <Select id="expense-direction" aria-label="Sort direction" value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)}>
              <option value="DESC">DESC</option>
              <option value="ASC">ASC</option>
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        {status === 'loading' ? (
          <div className="p-5 space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-16 w-full" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<ReceiptText className="h-5 w-5" />} title="No expenses found" description="Create an expense or adjust the filters." />
        ) : (
          <ExpenseTable
            expenses={filtered}
            canEdit={(expense) => Boolean(
              isGroupAdmin ||
              expense.createdBy === authUser?.id ||
              expense.paidBy.id === authUser?.id,
            )}
            onView={openDetails}
            onEdit={openEdit}
            onDelete={(expense) => { dispatch(clearExpenseFeedback()); setDeleteExpenseItem(expense) }}
          />
        )}
      </Card>

      {page && page.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">Page {page.page + 1} of {page.totalPages}</p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page.page === 0} onClick={() => setPageNumber((value) => Math.max(0, value - 1))}>Previous</Button>
            <Button variant="secondary" size="sm" disabled={page.page >= page.totalPages - 1} onClick={() => setPageNumber((value) => value + 1)}>Next</Button>
          </div>
        </div>
      )}

      <ExpenseForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditExpense(null); dispatch(clearExpenseFeedback()) }}
        members={members}
        expense={matchedEditExpense}
        isLoading={mutationLoading}
        error={formOpen ? error?.message : null}
        onSubmit={submitExpense}
      />
      <ExpenseDetails open={detailsOpen} expense={current} onClose={() => setDetailsOpen(false)} />
      <ConfirmationDialog
        open={deleteExpenseItem !== null}
        title="Delete expense"
        description="Deleting this expense recalculates group balances. Deletion is blocked only if subsequent settlements depend on it."
        confirmLabel="Delete expense"
        isLoading={mutationLoading}
        error={deleteExpenseItem ? error?.message : null}
        onConfirm={confirmDelete}
        onClose={() => { setDeleteExpenseItem(null); dispatch(clearExpenseFeedback()) }}
      />
    </div>
  )
}
