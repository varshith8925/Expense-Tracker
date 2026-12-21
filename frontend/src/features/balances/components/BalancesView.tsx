import { useEffect, useState } from 'react'
import { ArrowRight, Plus, Scale, Trash2, Users } from 'lucide-react'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Skeleton, Table } from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import { fetchGroupBalances } from '../balanceSlice'
import { formatMoneyInr, parseDecimalPaise } from '../../../utils/money'
import type { SuggestedTransaction } from '../balanceTypes'
import { fetchGroupSettlements } from '../../settlements/settlementSlice'
import type { Settlement } from '../../settlements/settlementTypes'

export function BalancesView({
  groupId,
  isGroupAdmin = false,
  onOpenSettlement,
  onDeleteSettlement,
}: {
  groupId: string
  isGroupAdmin?: boolean
  onOpenSettlement: (suggestion?: SuggestedTransaction) => void
  onDeleteSettlement?: (settlement: Settlement) => void
}) {
  const dispatch = useAppDispatch()
  const { balances, debts, status, error } = useAppSelector((state) => state.balances)
  const [active, setActive] = useState<'balances' | 'suggestions' | 'history'>('balances')
  const settlements = useAppSelector((state) => state.settlements.groupSettlements)
  const authUser = useAppSelector((state) => state.auth.user)
  const allSuggestions = debts?.suggestedTransactions ?? []

  useEffect(() => {
    if (groupId) {
      void dispatch(fetchGroupBalances(groupId))
      void dispatch(fetchGroupSettlements(groupId))
    }
  }, [dispatch, groupId])

  if (status === 'loading') {
    return (
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((item) => <Card key={item} className="p-5"><Skeleton className="h-5 w-28" /><Skeleton className="mt-4 h-8 w-36" /></Card>)}
      </div>
    )
  }

  if (status === 'failed') {
    return <div className="mt-4"><Alert tone="danger" title="Unable to load balances">{error?.message}</Alert></div>
  }

  const members = balances?.balances ?? []
  const myBalance = members.find((m) => m.userId === authUser?.id)
  const canRecordSettlement = myBalance?.status === 'OWES' || allSuggestions.some((s) => s.fromUserId === authUser?.id)

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]">
        <div className="flex gap-2">
          {(['balances', 'suggestions', 'history'] as const).map((tab) => (
            <button
              type="button"
              key={tab}
              onClick={() => setActive(tab)}
              className={`px-4 py-3 text-sm font-semibold capitalize ${active === tab ? 'border-b-2 border-[#233451] text-[#233451] dark:border-[#80b79a] dark:text-[#80b79a]' : 'text-slate-500'}`}
            >
              {tab === 'suggestions' ? 'Suggested repayments' : tab === 'history' ? 'Settlement history' : 'Member balances'}
            </button>
          ))}
        </div>
        {canRecordSettlement && (
          <div className="pb-2">
            <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => onOpenSettlement()}>
              Record settlement
            </Button>
          </div>
        )}
      </div>

      {active === 'balances' && (
        <>
          <div className="grid divide-y divide-[var(--border)] border-y border-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { label: 'Total outstanding', value: debts?.totalOutstanding ?? '0.00', tone: 'text-amber-700 bg-amber-50', icon: Scale },
              { label: 'Members owed', value: String(members.filter((member) => member.status === 'GETS_BACK').length), tone: 'text-emerald-700 bg-emerald-50', icon: Users },
              { label: 'Members owing', value: String(members.filter((member) => member.status === 'OWES').length), tone: 'text-red-700 bg-red-50', icon: Scale },
            ].map(({ label, value, tone, icon: Icon }) => (
              <div key={label} className="min-h-[120px] bg-[var(--surface)] p-5">
                <div className="flex items-start justify-between">
                  <div><p className="text-sm text-[var(--text-muted)]">{label}</p><p className="mt-3 font-mono text-2xl font-semibold tabular-nums">{label === 'Total outstanding' ? formatMoneyInr(value) : value}</p></div>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
                </div>
              </div>
            ))}
          </div>

          {members.length === 0 ? (
            <Card className="mt-4"><EmptyState icon={<Users className="h-5 w-5" />} title="No balances" description="No member balances were returned." /></Card>
          ) : (
            <Card className="mt-4">
              <Table headers={['Member', 'Total paid', 'Expense share', 'Settlements paid', 'Settlements received', 'Net balance', 'Status']}>
                {members.map((member) => {
                  const isNeg = member.netBalance.startsWith('-') && (parseDecimalPaise(member.netBalance.slice(1)) ?? 0n) > 0n
                  const isPos = !member.netBalance.startsWith('-') && (parseDecimalPaise(member.netBalance) ?? 0n) > 0n
                  return (
                    <tr key={member.userId} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-5 py-4"><div className="flex items-center gap-3"><Avatar name={member.fullName} size="sm" /><span className="font-bold">{member.fullName}</span></div></td>
                      <td className="px-5 py-4 font-medium">{formatMoneyInr(member.totalPaid)}</td>
                      <td className="px-5 py-4 font-medium">{formatMoneyInr(member.totalShare)}</td>
                      <td className="px-5 py-4 font-medium">{formatMoneyInr(member.totalSettlementsPaid)}</td>
                      <td className="px-5 py-4 font-medium">{formatMoneyInr(member.totalSettlementsReceived)}</td>
                      <td className={`px-5 py-4 font-extrabold ${isNeg ? 'text-red-600' : isPos ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>{formatMoneyInr(member.netBalance)}</td>
                      <td className="px-5 py-4"><Badge tone={member.status === 'OWES' ? 'danger' : member.status === 'GETS_BACK' ? 'success' : 'neutral'}>{member.status}</Badge></td>
                    </tr>
                  )
                })}
              </Table>
            </Card>
          )}
        </>
      )}

      {active === 'suggestions' && (
        <>
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-sm text-slate-500">Total outstanding</p><p className="mt-1 text-2xl font-extrabold">{formatMoneyInr(debts?.totalOutstanding ?? '0.00')}</p></div>
              <Badge tone="info">{debts?.numberOfPayments ?? 0} suggested payments</Badge>
            </div>
          </Card>
          {!allSuggestions.length ? (
            <Card className="mt-4"><EmptyState icon={<Scale className="h-5 w-5" />} title="All settled up" description="All recorded balances are settled." /></Card>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {allSuggestions.map((suggestion) => {
                const isOwnDebt = suggestion.fromUserId === authUser?.id
                return (
                  <Card key={`${suggestion.fromUserId}-${suggestion.toUserId}`} className="p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={suggestion.fromUserName} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-bold">{suggestion.fromUserName}</span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                      <Avatar name={suggestion.toUserName} size="sm" />
                      <span className="min-w-0 flex-1 truncate font-bold">{suggestion.toUserName}</span>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="text-xl font-extrabold">{formatMoneyInr(suggestion.amount)}</p>
                      {isOwnDebt ? (
                        <Button size="sm" onClick={() => onOpenSettlement(suggestion)}>Record repayment</Button>
                      ) : (
                        <Badge tone="warning">Pending from {suggestion.fromUserName}</Badge>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">Recommendation only — no payment is completed automatically.</p>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      {active === 'history' && (
        <Card className="mt-4">
          {settlements.length === 0 ? (
            <EmptyState icon={<Scale className="h-5 w-5" />} title="No settlement history" description="No settlements have been recorded for this group yet." />
          ) : (
            <Table headers={['Payer', 'Receiver', 'Amount', 'Method', 'Date', 'Status', 'Actions']}>
              {settlements.map((settlement) => {
                const canDelete = Boolean(
                  onDeleteSettlement &&
                  settlement.notes !== 'Wallet transfer' &&
                  (isGroupAdmin || settlement.paidBy === authUser?.id),
                )
                return (
                  <tr key={settlement.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-5 py-4 font-medium">{settlement.paidByName ?? settlement.paidBy}</td>
                    <td className="px-5 py-4 font-medium">{settlement.receivedByName ?? settlement.receivedBy}</td>
                    <td className="px-5 py-4 font-extrabold">{formatMoneyInr(settlement.amount)}</td>
                    <td className="px-5 py-4"><Badge tone="info">{settlement.paymentMethod}</Badge></td>
                    <td className="px-5 py-4">{settlement.paymentDate}</td>
                    <td className="px-5 py-4"><Badge tone={settlement.status === 'COMPLETED' ? 'success' : 'neutral'}>{settlement.status ?? 'Not provided'}</Badge></td>
                    <td className="px-5 py-4">
                      {canDelete ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Delete settlement"
                          onClick={() => onDeleteSettlement?.(settlement)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </Table>
          )}
        </Card>
      )}
    </div>
  )
}
