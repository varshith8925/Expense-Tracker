import { useEffect, useState } from 'react'
import { AppShell } from '../../../layouts/AppShell'
import { Alert, Button, Card, EmptyState, Select, Skeleton } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import { fetchWalletTransaction, fetchWalletTransactions } from '../walletSlice'
import { TransactionTable } from '../components/TransactionTable'
import { TransactionDetails } from '../components/TransactionDetails'
import type { WalletTransaction } from '../walletTypes'

export function TransactionsPage() {
  const dispatch = useAppDispatch()
  const { transactions, currentTransaction, status, error } = useAppSelector((state) => state.wallet)
  const [page, setPage] = useState(0)
  const [type, setType] = useState('')
  const [transactionStatus, setTransactionStatus] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)

  useEffect(() => {
    void dispatch(fetchWalletTransactions({
      page,
      size: 10,
      ...(type ? { type } : {}),
      ...(transactionStatus ? { status: transactionStatus } : {}),
    }))
  }, [dispatch, page, type, transactionStatus])

  const openDetails = (transaction: WalletTransaction) => {
    setDetailsOpen(true)
    void dispatch(fetchWalletTransaction(transaction.transactionId))
  }

  return (
    <AppShell title="Wallet Transactions">
      {error && <div className="mb-4"><Alert tone="danger" title="Transactions unavailable">{error.message}</Alert></div>}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Select id="transaction-type" label="Type" value={type} onChange={(event) => { setType(event.target.value); setPage(0) }}>
          <option value="">All types</option>
          <option value="TRANSFER">TRANSFER</option>
          <option value="ADMIN_CREDIT">ADMIN_CREDIT</option>
        </Select>
        <Select id="transaction-status" label="Status" value={transactionStatus} onChange={(event) => { setTransactionStatus(event.target.value); setPage(0) }}>
          <option value="">All statuses</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILED">FAILED</option>
        </Select>
      </div>
      <Card>
        {status === 'loading' ? (
          <div className="p-5 space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
        ) : !transactions?.content.length ? (
          <EmptyState title="No transactions" description="No transactions match the selected filters." icon={<span />} />
        ) : (
          <TransactionTable transactions={transactions.content} onView={openDetails} />
        )}
      </Card>
      {transactions && transactions.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">Page {transactions.page + 1} of {transactions.totalPages}</p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={transactions.page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <Button size="sm" variant="secondary" disabled={transactions.page >= transactions.totalPages - 1} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        </div>
      )}
      <TransactionDetails open={detailsOpen} transaction={currentTransaction} onClose={() => setDetailsOpen(false)} />
    </AppShell>
  )
}
