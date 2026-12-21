import { useEffect, useState } from 'react'
import { Eye, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, ConfirmationDialog, EmptyState, Input, Skeleton, Table, Toast } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import {
  clearSettlementFeedback,
  deleteSettlement,
  fetchMySettlements,
  fetchSettlement,
} from '../settlementSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'
import { fetchGroups } from '../../groups/groupSlice'
import { SettlementDetails } from '../components/SettlementDetails'
import type { Settlement } from '../settlementTypes'
import { formatMoneyInr } from '../../../utils/money'
import { AppShell } from '../../../layouts/AppShell'

export function SettlementsPage() {
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)
  const { myPage, status, mutationLoading, error, successMessage, current } = useAppSelector((state) => state.settlements)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Settlement | null>(null)

  useEffect(() => {
    void dispatch(fetchMySettlements({ page, size: 10 }))
  }, [dispatch, page])

  const settlements = myPage?.content ?? []
  const filtered = settlements.filter((settlement) =>
    `${settlement.paidByName ?? ''} ${settlement.receivedByName ?? ''} ${settlement.paidBy} ${settlement.receivedBy} ${settlement.paymentMethod}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  )

  const openDetails = (settlementId: string) => {
    setDetailsOpen(true)
    void dispatch(fetchSettlement(settlementId))
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    void dispatch(deleteSettlement(deleteTarget.id)).then((action) => {
      if (deleteSettlement.fulfilled.match(action)) {
        setDeleteTarget(null)
        void dispatch(fetchMySettlements({ page, size: 10 }))
        void dispatch(fetchDashboard())
        void dispatch(fetchGroups())
      }
    })
  }

  return (
    <AppShell title="Settlements">
      <div>
        {error && !deleteTarget && <div className="mb-4"><Alert tone="danger" title="Settlement request failed">{error.message}</Alert></div>}
        {successMessage && <Toast title="Success" message={successMessage} onClose={() => dispatch(clearSettlementFeedback())} />}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><p className="text-sm text-slate-500">Repayment history</p><h2 className="mt-1 text-2xl font-extrabold">My settlements</h2></div>
        </div>
        <Card className="mb-4 p-4"><Input id="settlement-search" aria-label="Search settlements" placeholder="Search payer, receiver or method" value={search} onChange={(event) => setSearch(event.target.value)} /></Card>
        <Card>
          {status === 'loading' ? (
            <div className="p-5 space-y-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-14 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={<Eye className="h-5 w-5" />} title="No settlements found" description="No settlement history was returned." />
          ) : (
            <Table headers={['Payer', 'Receiver', 'Amount', 'Method', 'Date', 'Status', 'Actions']}>
              {filtered.map((settlement) => {
                const canDelete = settlement.notes !== 'Wallet transfer' && settlement.paidBy === authUser?.id
                return (
                  <tr key={settlement.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-5 py-4 font-medium">{settlement.paidByName ?? settlement.paidBy}</td>
                    <td className="px-5 py-4 font-medium">{settlement.receivedByName ?? settlement.receivedBy}</td>
                    <td className="px-5 py-4 font-extrabold">{formatMoneyInr(settlement.amount)}</td>
                    <td className="px-5 py-4"><Badge tone="info">{settlement.paymentMethod}</Badge></td>
                    <td className="px-5 py-4">{settlement.paymentDate}</td>
                    <td className="px-5 py-4"><Badge tone={settlement.status === 'COMPLETED' ? 'success' : 'neutral'}>{settlement.status ?? 'Not provided'}</Badge></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openDetails(settlement.id)} aria-label="View settlement"><Eye className="h-4 w-4" /></Button>
                        {canDelete && (
                          <Button variant="ghost" size="sm" onClick={() => { dispatch(clearSettlementFeedback()); setDeleteTarget(settlement) }} aria-label="Delete settlement">
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </Table>
          )}
        </Card>
        {myPage && myPage.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">Page {myPage.page + 1} of {myPage.totalPages}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={myPage.page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={myPage.page >= myPage.totalPages - 1} onClick={() => setPage((value) => value + 1)}>Next</Button>
            </div>
          </div>
        )}
        <SettlementDetails open={detailsOpen} settlement={current} onClose={() => setDetailsOpen(false)} />
        <ConfirmationDialog
          open={deleteTarget !== null}
          title="Delete settlement"
          description="Deleting this manual settlement recalculates group balances. Wallet transfer settlements cannot be deleted."
          confirmLabel="Delete settlement"
          isLoading={mutationLoading}
          error={deleteTarget ? error?.message : null}
          onConfirm={confirmDelete}
          onClose={() => { setDeleteTarget(null); dispatch(clearSettlementFeedback()) }}
        />
      </div>
    </AppShell>
  )
}
