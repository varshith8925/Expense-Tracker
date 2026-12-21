import { useCallback, useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { AppShell } from '../../../layouts/AppShell'
import { Alert, Card, EmptyState, Skeleton, Toast } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import { addDemoWalletCredits, clearWalletFeedback, fetchWallet, fetchWalletTransaction, fetchWalletTransactions, transferWalletMoney } from '../walletSlice'
import { WalletBalanceCard } from '../components/WalletBalanceCard'
import { ChangePinForm, PinSetupForm } from '../components/PinForms'
import { TransferForm, type TransferFormValues } from '../components/TransferForm'
import { TransactionTable } from '../components/TransactionTable'
import { TransactionDetails } from '../components/TransactionDetails'
import type { WalletTransaction } from '../walletTypes'
import { fetchGroupBalances } from '../../balances/balanceSlice'
import { fetchGroupSettlements } from '../../settlements/settlementSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'
import { fetchGroups, fetchGroupMembers } from '../../groups/groupSlice'

export function WalletPage() {
  const dispatch = useAppDispatch()
  const { wallet, transactions, currentTransaction, status, mutationLoading, error, successMessage, transferResult } =
    useAppSelector((state) => state.wallet)
  const groups = useAppSelector((state) => state.groups.list)
  const groupMembers = useAppSelector((state) => state.groups.members)
  const authUser = useAppSelector((state) => state.auth.user)
  const [transferOpen, setTransferOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState('')

  useEffect(() => {
    void dispatch(fetchWallet())
    void dispatch(fetchWalletTransactions({ page: 0, size: 5 }))
    void dispatch(fetchGroups())
  }, [dispatch])

  const handleGroupChange = useCallback((groupId: string) => {
    if (groupId) void dispatch(fetchGroupMembers(groupId))
  }, [dispatch])

  const openTransfer = () => {
    dispatch(clearWalletFeedback())
    if (!idempotencyKey) {
      setIdempotencyKey(globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`)
    }
    setTransferOpen(true)
  }

  const submitTransfer = (values: TransferFormValues) => {
    if (mutationLoading) return
    void dispatch(transferWalletMoney({
      receiverId: values.receiverId,
      groupId: values.groupId || null,
      amount: values.amount,
      transactionPin: values.transactionPin,
      idempotencyKey,
    })).then((action) => {
      if (transferWalletMoney.fulfilled.match(action)) {
        setTransferOpen(false)
        setIdempotencyKey('')
        void dispatch(fetchWallet())
        void dispatch(fetchWalletTransactions({ page: 0, size: 5 }))
        void dispatch(fetchDashboard())
        void dispatch(fetchGroups())
        if (values.groupId) {
          void dispatch(fetchGroupBalances(values.groupId))
          void dispatch(fetchGroupSettlements(values.groupId))
        }
      }
    })
  }

  const openDetails = (transaction: WalletTransaction) => {
    setDetailsOpen(true)
    void dispatch(fetchWalletTransaction(transaction.transactionId))
  }

  const filteredReceivers = groupMembers.filter((member) => member.userId !== authUser?.id)

  return (
    <AppShell title="My Wallet">
      {error && !transferOpen && <div className="mb-4"><Alert tone="danger" title="Wallet request failed">{error.message}</Alert></div>}
      {successMessage && <Toast title="Success" message={successMessage} onClose={() => dispatch(clearWalletFeedback())} />}
      {transferResult && (
        <div className="mb-4"><Alert tone="success" title="Transfer confirmed">
          Transaction ID: <span className="font-mono">{transferResult.transactionId}</span>
        </Alert></div>
      )}
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">Internal credits</p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.035em]">My Wallet</h1>
        {authUser?.role === 'ADMIN' && (
          <button
            type="button"
            className="mt-4 rounded-md border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#202d25]"
            disabled={mutationLoading}
            onClick={() => {
              void dispatch(addDemoWalletCredits({
                userId: authUser.id,
                amount: '2000.00',
                reason: 'Initial demo wallet credit',
              })).then((action) => {
                if (addDemoWalletCredits.fulfilled.match(action)) {
                  void dispatch(fetchWallet())
                  void dispatch(fetchWalletTransactions({ page: 0, size: 5 }))
                }
              })
            }}
          >
            Add demo credits (₹2,000.00)
          </button>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {status === 'loading' && !wallet ? (
          <Card className="p-6"><Skeleton className="h-44 w-full" /></Card>
        ) : (
          <WalletBalanceCard wallet={wallet} onSend={openTransfer} />
        )}
        <section>
          <div className="border-b border-[var(--border)] pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Security</p>
            <div className="mt-4 flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e9f0e9] text-[#174c3c] dark:bg-[#202d25] dark:text-[#80b79a]"><ShieldCheck className="h-4 w-4" /></span>
              <div><p className="text-sm font-semibold">PIN-protected transfers</p><p className="mt-1 text-sm text-[var(--text-muted)]">Set a 4-digit transaction PIN before transferring simulated credits.</p></div>
            </div>
          </div>
          <div className="grid gap-6 pt-6 md:grid-cols-2">
            <PinSetupForm />
            <ChangePinForm />
          </div>
        </section>
      </div>

      <Card title="Recent transactions" className="mt-4">
        {status === 'loading' && !transactions ? (
          <div className="p-5 space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
        ) : !transactions?.content.length ? (
          <EmptyState title="No transactions" description="No wallet transactions were returned." icon={<ShieldCheck className="h-5 w-5" />} />
        ) : (
          <TransactionTable transactions={transactions.content} onView={openDetails} />
        )}
      </Card>

      <TransferForm
        open={transferOpen}
        wallet={wallet}
        members={filteredReceivers}
        groups={groups}
        onGroupChange={handleGroupChange}
        isLoading={mutationLoading}
        error={transferOpen ? error?.message : null}
        onClose={() => {
          setTransferOpen(false)
          setIdempotencyKey('')
          dispatch(clearWalletFeedback())
        }}
        onSubmit={submitTransfer}
      />
      <TransactionDetails open={detailsOpen} transaction={currentTransaction} onClose={() => setDetailsOpen(false)} />
    </AppShell>
  )
}
