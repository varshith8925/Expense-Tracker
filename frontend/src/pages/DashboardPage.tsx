import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, RefreshCw, Scale } from 'lucide-react'
import { AppShell } from '../layouts/AppShell'
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from '../components/ui'
import { useAppDispatch, useAppSelector } from '../hooks/redux'
import { fetchDashboard, refreshDashboard } from '../features/dashboard/dashboardSlice'
import { formatMoneyInr } from '../utils/money'

export function DashboardPage() {
  const dispatch = useAppDispatch()
  const { data, status, refreshing, error } = useAppSelector((state) => state.dashboard)
  const user = useAppSelector((state) => state.auth.user)
  const [date] = useState(() => new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()))

  useEffect(() => {
    void dispatch(fetchDashboard())
  }, [dispatch])

  const loading = (status === 'idle' || status === 'loading') && !data

  return (
    <AppShell title="Overview">
      <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#777d78] dark:text-[#a4b0a6]">{date}</p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.035em] text-[#17211d] dark:text-[#f1f4ef]">
            Welcome back{user?.fullName ? `, ${user.fullName}` : ''}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />} onClick={() => void dispatch(refreshDashboard())} disabled={refreshing}>
            Refresh
          </Button>
          <Link to="/groups"><Button size="sm" icon={<Scale className="h-4 w-4" />}>View groups</Button></Link>
        </div>
      </header>

      {error && <Alert tone="danger" title="Dashboard unavailable">{error.message}</Alert>}

      {loading ? (
        <div className="grid gap-px overflow-hidden border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="min-h-[150px] bg-[var(--surface)] p-6">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-5 h-8 w-36" />
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          <section className="overflow-hidden border-y border-[var(--border)] sm:rounded-lg sm:border">
            <div className="grid divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
              {[
                ['You owe', data.youOwe, 'Outstanding', ArrowUpRight],
                ['You are owed', data.youAreOwed, 'Receivable', ArrowDownLeft],
                ['Net position', data.netBalance, 'Combined balance', Scale],
              ].map(([label, value, caption, Icon]) => {
                const IconComponent = Icon as typeof Scale
                return (
                  <div key={String(label)} className="min-h-[148px] bg-[var(--surface)] p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-[var(--text-muted)]">{String(label)}</p>
                      <IconComponent className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                    <p className="mt-5 font-mono text-3xl font-semibold tracking-[-0.04em] tabular-nums">{formatMoneyInr(String(value))}</p>
                    <p className="mt-3 text-xs text-[var(--text-muted)]">{String(caption)}</p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
            <Card className="p-0">
              <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Activity</p>
                  <h2 className="mt-1 text-lg font-medium">Recent movement</h2>
                </div>
                <div className="flex gap-4 text-xs">
                  <Link to="/groups" className="text-[#174c3c] dark:text-[#80b79a]">Groups</Link>
                  <Link to="/settlements" className="text-[#174c3c] dark:text-[#80b79a]">Settlements</Link>
                </div>
              </div>
              {data.recentExpenses.length === 0 && data.recentSettlements.length === 0 && data.recentTransactions.length === 0 ? (
                <EmptyState title="No recent activity" description="Recorded expenses and repayments will appear here." icon={<Scale className="h-5 w-5" />} />
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {data.recentExpenses.slice(0, 4).map((item) => (
                    <Link key={`exp-${item.id}`} to={`/groups/${item.groupId}`} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-[#202d25]">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{item.title}</p>
                        <p className="truncate text-xs text-[var(--text-muted)]">{item.groupName} · Paid by {item.paidByName}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge tone="neutral">{item.category}</Badge>
                        <span className="font-mono text-sm font-semibold tabular-nums">{formatMoneyInr(item.totalAmount)}</span>
                      </div>
                    </Link>
                  ))}
                  {data.recentSettlements.slice(0, 3).map((item) => (
                    <Link key={`set-${item.id}`} to={`/groups/${item.groupId}`} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-[#202d25]">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{item.paidByName} paid {item.receivedByName}</p>
                        <p className="truncate text-xs text-[var(--text-muted)]">{item.groupName} · {item.paymentMethod}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge tone="success">Settlement</Badge>
                        <span className="font-mono text-sm font-semibold tabular-nums">{formatMoneyInr(item.amount)}</span>
                      </div>
                    </Link>
                  ))}
                  {data.recentTransactions.slice(0, 3).map((item) => (
                    <Link key={`tx-${item.transactionId}`} to="/wallet" className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-[#202d25]">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{item.type === 'ADMIN_CREDIT' ? 'Wallet credit' : `Transfer · ${item.counterpartyName}`}</p>
                        <p className="truncate text-xs text-[var(--text-muted)]">{item.direction} · {item.status}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <Badge tone="info">Wallet</Badge>
                        <span className="font-mono text-sm font-semibold tabular-nums">{formatMoneyInr(item.amount)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">At a glance</p>
              <dl className="mt-5 divide-y divide-[var(--border)]">
                <div className="flex items-center justify-between py-4"><dt className="text-sm text-[var(--text-muted)]">Total expenses</dt><dd className="font-mono font-semibold tabular-nums">{formatMoneyInr(data.totalExpenses)}</dd></div>
                <div className="flex items-center justify-between py-4"><dt className="text-sm text-[var(--text-muted)]">Active groups</dt><dd className="font-mono font-semibold tabular-nums">{data.activeGroups}</dd></div>
                <div className="flex items-center justify-between py-4"><dt className="text-sm text-[var(--text-muted)]">Settlements</dt><dd className="font-mono font-semibold tabular-nums">{formatMoneyInr(data.totalSettlements)}</dd></div>
              </dl>
            </Card>
          </section>
        </>
      ) : null}
    </AppShell>
  )
}
