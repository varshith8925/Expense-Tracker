import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Plus, Users } from 'lucide-react'
import { AppShell } from '../../../layouts/AppShell'
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Skeleton,
  Toast,
} from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import {
  acceptGroupInvitation,
  clearGroupFeedback,
  createGroup,
  declineGroupInvitation,
  fetchGroups,
  fetchInvitations,
} from '../groupSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'
import { fetchNotifications } from '../../notifications/notificationSlice'
import { GroupCategory } from '../../../types/enums'
import type { CreateGroupRequest } from '../groupTypes'
import { formatMoneyInr, parseDecimalPaise } from '../../../utils/money'
import { GroupFormModal } from '../components/GroupFormModal'

export function GroupsPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { list, invitations, listStatus, mutationLoading, invitationLoadingId, error, successMessage } =
    useAppSelector((state) => state.groups)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'ALL' | keyof typeof GroupCategory>('ALL')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    void dispatch(fetchGroups())
    void dispatch(fetchInvitations())
  }, [dispatch])

  const filtered = useMemo(() => list.filter((group) => {
    const matchesSearch = group.name.toLowerCase().includes(search.trim().toLowerCase())
    const matchesCategory = category === 'ALL' || group.category === category
    return matchesSearch && matchesCategory
  }), [list, search, category])

  const submitCreate = async (values: CreateGroupRequest) => {
    const action = await dispatch(createGroup(values))
    if (createGroup.fulfilled.match(action)) {
      setCreateOpen(false)
      void dispatch(fetchGroups())
      void dispatch(fetchDashboard())
      navigate(`/groups/${action.payload.data.id}`)
    }
  }

  const handleAccept = async (invitationId: string) => {
    const action = await dispatch(acceptGroupInvitation(invitationId))
    if (acceptGroupInvitation.fulfilled.match(action)) {
      void dispatch(fetchGroups())
      void dispatch(fetchDashboard())
      void dispatch(fetchNotifications())
    }
  }

  const handleDecline = async (invitationId: string) => {
    const action = await dispatch(declineGroupInvitation(invitationId))
    if (declineGroupInvitation.fulfilled.match(action)) {
      void dispatch(fetchNotifications())
    }
  }

  return (
    <AppShell title="My Groups">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">Shared expenses</p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.035em] text-[#17211d] dark:text-[#f1f4ef]">My groups</h1>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => { dispatch(clearGroupFeedback()); setCreateOpen(true) }}>Create group</Button>
      </div>

      {error && !createOpen && (
        <div className="mb-4">
          <Alert tone="danger" title="Group request failed">{error.message}</Alert>
        </div>
      )}
      {successMessage && (
        <Toast title="Success" message={successMessage} onClose={() => dispatch(clearGroupFeedback())} />
      )}

      {invitations.length > 0 && (
        <Card title="Pending invitations" className="mb-6">
          <div className="divide-y divide-[var(--border)]">
            {invitations.map((invite) => (
              <div key={invite.id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e9f0e9] text-[#174c3c] dark:bg-[#202d25] dark:text-[#80b79a]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{invite.groupName}</p>
                    <p className="text-xs text-[var(--text-muted)]">Invited by {invite.invitedBy}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    isLoading={invitationLoadingId === invite.id}
                    disabled={invitationLoadingId !== null}
                    onClick={() => void handleAccept(invite.id)}
                  >
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={invitationLoadingId !== null}
                    onClick={() => void handleDecline(invite.id)}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mb-5 border-b border-[var(--border)] pb-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <Input
            id="group-search"
            aria-label="Search groups"
            placeholder="Search groups"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select id="group-category-filter" aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value as 'ALL' | keyof typeof GroupCategory)}>
            <option value="ALL">All categories</option>
            {Object.values(GroupCategory).map((item) => <option key={item} value={item}>{item}</option>)}
          </Select>
        </div>
      </div>

      {listStatus === 'loading' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="p-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-3 h-4 w-24" />
              <Skeleton className="mt-8 h-16 w-full" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title={list.length === 0 ? 'No groups yet' : 'No matching groups'}
            description={list.length === 0 ? 'Create a group to start sharing expenses.' : 'Try another search or category.'}
            action={list.length === 0 ? <Button icon={<Plus className="h-4 w-4" />} onClick={() => { dispatch(clearGroupFeedback()); setCreateOpen(true) }}>Create group</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="overflow-hidden border-y border-[var(--border)] sm:border">
          {filtered.map((group) => {
            const balancePaise = parseDecimalPaise(group.myBalance.replace('-', '')) ?? 0n
            const isNegative = group.myBalance.startsWith('-') && balancePaise > 0n
            const isPositive = !group.myBalance.startsWith('-') && balancePaise > 0n
            const balanceClass = isNegative
              ? 'text-[#b44d4d]'
              : isPositive
                ? 'text-[#16866a]'
                : 'text-[var(--text-muted)]'
            return (
              <Link key={group.id} to={`/groups/${group.id}`} className="group">
                <div className="grid gap-3 border-b border-[var(--border)] px-5 py-5 transition last:border-b-0 group-hover:bg-[#f2f3ef] dark:group-hover:bg-[#202d25] sm:grid-cols-[minmax(180px,1.4fr)_100px_150px_150px] sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e9f0e9] text-[#174c3c] dark:bg-[#202d25] dark:text-[#80b79a]"><Users className="h-4 w-4" /></span>
                    <div className="min-w-0"><p className="truncate text-sm font-semibold">{group.name}</p><Badge tone="info">{group.category}</Badge></div>
                  </div>
                  <div><p className="text-xs text-[var(--text-muted)]">Members</p><p className="mt-1 font-mono text-sm font-semibold">{group.memberCount}</p></div>
                  <div><p className="text-xs text-[var(--text-muted)]">Expenses</p><p className="mt-1 font-mono text-sm font-semibold tabular-nums">{formatMoneyInr(group.totalExpenses)}</p></div>
                  <div><p className="text-xs text-[var(--text-muted)]">Balance</p><p className={`mt-1 font-mono text-sm font-semibold tabular-nums ${balanceClass}`}>{formatMoneyInr(group.myBalance)}</p></div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <GroupFormModal
        open={createOpen}
        onClose={() => { setCreateOpen(false); dispatch(clearGroupFeedback()) }}
        onSubmit={(values) => void submitCreate(values as CreateGroupRequest)}
        isLoading={mutationLoading}
        error={createOpen ? error?.message : null}
      />
    </AppShell>
  )
}
