import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  ArrowLeft,
  ReceiptText,
  Scale,
  Trash2,
  Pencil,
  UserPlus,
  Users,
} from 'lucide-react'
import { AppShell } from '../../../layouts/AppShell'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmationDialog,
  EmptyState,
  Input,
  Modal,
  Skeleton,
  Toast,
} from '../../../components/ui'
import { useAppDispatch, useAppSelector } from '../../../hooks/redux'
import {
  addGroupMember,
  clearGroupDetail,
  clearGroupFeedback,
  deleteGroup,
  fetchGroup,
  fetchGroupMembers,
  fetchGroups,
  removeGroupMember,
  updateGroup,
} from '../groupSlice'
import { GroupFormModal } from '../components/GroupFormModal'
import { formatMoneyInr } from '../../../utils/money'
import type { UpdateGroupRequest } from '../groupTypes'
import { ExpensesPage } from '../../expenses/pages/ExpensesPage'
import { BalancesView } from '../../balances/components/BalancesView'
import { SettlementForm } from '../../settlements/components/SettlementForm'
import {
  clearSettlementFeedback,
  createSettlement,
  deleteSettlement,
  fetchGroupSettlements,
} from '../../settlements/settlementSlice'
import type { SuggestedTransaction } from '../../balances/balanceTypes'
import type { Settlement, SettlementRequest } from '../../settlements/settlementTypes'
import { fetchGroupBalances } from '../../balances/balanceSlice'
import { fetchDashboard } from '../../dashboard/dashboardSlice'

const memberSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
})
type MemberForm = z.infer<typeof memberSchema>

export function GroupDetailPage() {
  const { groupId = '' } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const authUser = useAppSelector((state) => state.auth.user)
  const { current, members, detailStatus, mutationLoading, error, successMessage } =
    useAppSelector((state) => state.groups)
  const {
    mutationLoading: settlementMutationLoading,
    error: settlementError,
    successMessage: settlementSuccessMessage,
  } = useAppSelector((state) => state.settlements)

  const [activeTab, setActiveTab] = useState<'overview' | 'members' | 'expenses' | 'balances'>('overview')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [memberOpen, setMemberOpen] = useState(false)
  const [removeUserId, setRemoveUserId] = useState<string | null>(null)
  const [settlementOpen, setSettlementOpen] = useState(false)
  const [settlementInitial, setSettlementInitial] = useState<Partial<SettlementRequest> | null>(null)
  const [deleteSettlementItem, setDeleteSettlementItem] = useState<Settlement | null>(null)

  const memberForm = useForm<MemberForm>({ defaultValues: { email: '' } })

  useEffect(() => {
    if (groupId) {
      dispatch(clearGroupFeedback())
      dispatch(clearSettlementFeedback())
      void dispatch(fetchGroup(groupId))
      void dispatch(fetchGroupMembers(groupId))
    }
    return () => {
      dispatch(clearGroupDetail())
    }
  }, [dispatch, groupId])

  const admin = Boolean(
    current?.createdBy === authUser?.id ||
    members.some((member) => member.userId === authUser?.id && member.role === 'ADMIN'),
  )
  const removeMember = members.find((member) => member.userId === removeUserId)

  const refreshAllGroupData = () => {
    void dispatch(fetchGroup(groupId))
    void dispatch(fetchGroupMembers(groupId))
    void dispatch(fetchGroupBalances(groupId))
    void dispatch(fetchGroupSettlements(groupId))
    void dispatch(fetchGroups())
    void dispatch(fetchDashboard())
  }

  const submitMember = (values: MemberForm) => {
    const result = memberSchema.safeParse(values)
    if (!result.success) {
      memberForm.setError('email', { message: result.error.issues[0].message })
      return
    }
    void dispatch(addGroupMember({ groupId, payload: { email: result.data.email } })).then((action) => {
      if (addGroupMember.fulfilled.match(action)) {
        memberForm.reset()
        setMemberOpen(false)
      }
    })
  }

  const submitUpdate = (values: UpdateGroupRequest) => {
    void dispatch(updateGroup({ groupId, payload: values })).then((action) => {
      if (updateGroup.fulfilled.match(action)) {
        setEditOpen(false)
        void dispatch(fetchGroups())
      }
    })
  }

  const confirmDelete = () => {
    void dispatch(deleteGroup(groupId)).then((action) => {
      if (deleteGroup.fulfilled.match(action)) {
        setDeleteOpen(false)
        void dispatch(fetchDashboard())
        void dispatch(fetchGroups())
        navigate('/groups', { replace: true })
      }
    })
  }

  const confirmRemoveMember = () => {
    if (!removeUserId) return
    void dispatch(removeGroupMember({ groupId, userId: removeUserId })).then((action) => {
      if (removeGroupMember.fulfilled.match(action)) {
        setRemoveUserId(null)
        refreshAllGroupData()
      }
    })
  }

  const openSettlement = (suggestion?: SuggestedTransaction) => {
    dispatch(clearSettlementFeedback())
    setSettlementInitial(suggestion ? {
      paidBy: suggestion.fromUserId,
      receivedBy: suggestion.toUserId,
      amount: suggestion.amount,
    } : null)
    setSettlementOpen(true)
  }

  const submitSettlement = (payload: SettlementRequest) => {
    void dispatch(createSettlement({ groupId, payload })).then((action) => {
      if (createSettlement.fulfilled.match(action)) {
        setSettlementOpen(false)
        setSettlementInitial(null)
        refreshAllGroupData()
      }
    })
  }

  const confirmDeleteSettlement = () => {
    if (!deleteSettlementItem) return
    void dispatch(deleteSettlement(deleteSettlementItem.id)).then((action) => {
      if (deleteSettlement.fulfilled.match(action)) {
        setDeleteSettlementItem(null)
        refreshAllGroupData()
      }
    })
  }

  const createdAt = current?.createdAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(current.createdAt))
    : 'Not available'

  const anyDialogOpen = editOpen || deleteOpen || memberOpen || removeUserId !== null

  return (
    <AppShell title="Group Details">
      <Link to="/groups" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
        <ArrowLeft className="h-4 w-4" /> Back to groups
      </Link>

      {error && !anyDialogOpen && (
        <div className="mb-4">
          <Alert tone="danger" title="Group request failed">{error.message}</Alert>
        </div>
      )}
      {settlementError && !settlementOpen && !deleteSettlementItem && (
        <div className="mb-4">
          <Alert tone="danger" title="Settlement request failed">{settlementError.message}</Alert>
        </div>
      )}
      {successMessage && (
        <Toast title="Success" message={successMessage} onClose={() => dispatch(clearGroupFeedback())} />
      )}
      {settlementSuccessMessage && (
        <Toast title="Success" message={settlementSuccessMessage} onClose={() => dispatch(clearSettlementFeedback())} />
      )}

      {detailStatus === 'loading' ? (
        <Card className="p-6">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="mt-3 h-4 w-72" />
          <Skeleton className="mt-8 h-36 w-full" />
        </Card>
      ) : current ? (
        <>
          <Card className="p-5 md:p-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#edf1f6] text-[#233451]">
                  <Users className="h-6 w-6" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">{current.name}</h2>
                    <Badge tone="info">{current.category}</Badge>
                  </div>
                  <p className="mt-1 max-w-2xl text-sm text-slate-500">
                    {current.description || 'No description provided'}
                  </p>
                </div>
              </div>
              {admin && (
                <div className="flex gap-2">
                  <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={() => { dispatch(clearGroupFeedback()); setEditOpen(true) }}>Edit</Button>
                  <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => { dispatch(clearGroupFeedback()); setDeleteOpen(true) }}>Delete</Button>
                </div>
              )}
            </div>
            <div className="mt-6 grid gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Created</p>
                <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">{createdAt}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Members</p>
                <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">{members.length}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total expenses</p>
                <p className="mt-1 text-sm font-bold text-slate-700 dark:text-slate-200">{formatMoneyInr(current.totalExpenses)}</p>
              </div>
            </div>
          </Card>

          <div className="mt-4 overflow-x-auto border-b border-[var(--border)]">
            <div className="flex min-w-max gap-1">
              {(['overview', 'members', 'expenses', 'balances'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab)
                    if (tab === 'members') void dispatch(fetchGroupMembers(groupId))
                  }}
                  className={`relative px-4 py-3 text-sm font-semibold capitalize transition ${activeTab === tab ? 'text-[#233451] dark:text-[#80b79a]' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                >
                  {tab}
                  {activeTab === tab && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#233451] dark:bg-[#80b79a]" />}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card title="Group summary" className="p-5">
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Category</dt><dd className="font-bold">{current.category}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Member count</dt><dd className="font-bold">{members.length}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-slate-500">Total expenses</dt><dd className="font-bold">{formatMoneyInr(current.totalExpenses)}</dd></div>
                </dl>
              </Card>
              <Card title="Expenses & balances" className="p-5">
                <div className="mt-5 grid gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('expenses')}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] p-4 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#202d25]"
                  >
                    View expenses <ReceiptText className="h-4 w-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('balances')}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] p-4 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#202d25]"
                  >
                    View balances <Scale className="h-4 w-4 text-slate-400" />
                  </button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'members' && (
            <Card title="Group members" action={admin ? <Button size="sm" icon={<UserPlus className="h-4 w-4" />} onClick={() => { dispatch(clearGroupFeedback()); setMemberOpen(true) }}>Invite member</Button> : undefined} className="mt-4">
              {members.length === 0 ? (
                <EmptyState icon={<Users className="h-5 w-5" />} title="No members" description="No members were returned by the backend." />
              ) : (
                <div className="divide-y divide-[var(--border)] px-5">
                  {members.map((member) => (
                    <div key={member.userId} className="flex items-center gap-3 py-4">
                      <Avatar name={member.fullName} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-slate-900 dark:text-slate-100">{member.fullName}</p>
                        <p className="truncate text-sm text-slate-500">{member.email}</p>
                      </div>
                      {member.netBalance && (
                        <div className="text-right">
                          <p className={`font-mono text-sm font-bold ${member.balanceStatus === 'OWES' ? 'text-red-600' : member.balanceStatus === 'GETS_BACK' ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}`}>
                            {formatMoneyInr(member.netBalance)}
                          </p>
                          <p className="text-xs text-slate-400">
                            {member.balanceStatus === 'OWES' ? 'owing' : member.balanceStatus === 'GETS_BACK' ? 'owed' : 'settled'}
                          </p>
                        </div>
                      )}
                      <Badge tone={member.role === 'ADMIN' ? 'info' : 'neutral'}>{member.role}</Badge>
                      {admin && member.userId !== authUser?.id && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Trash2 className="h-4 w-4 text-red-500" />}
                          onClick={() => { dispatch(clearGroupFeedback()); setRemoveUserId(member.userId) }}
                          aria-label={`Remove ${member.fullName}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'expenses' && (
            <ExpensesPage groupId={groupId} />
          )}

          {activeTab === 'balances' && (
            <>
              <BalancesView
                groupId={groupId}
                isGroupAdmin={admin}
                onOpenSettlement={openSettlement}
                onDeleteSettlement={(settlement) => {
                  dispatch(clearSettlementFeedback())
                  setDeleteSettlementItem(settlement)
                }}
              />
              <SettlementForm
                open={settlementOpen}
                members={members}
                initial={settlementInitial}
                isLoading={settlementMutationLoading}
                error={settlementOpen ? settlementError?.message : null}
                outstandingAmount={settlementInitial?.amount}
                onClose={() => { setSettlementOpen(false); setSettlementInitial(null); dispatch(clearSettlementFeedback()) }}
                onSubmit={submitSettlement}
              />
              <ConfirmationDialog
                open={deleteSettlementItem !== null}
                title="Delete settlement"
                description="Deleting this manual settlement recalculates member balances. Wallet transfer settlements cannot be deleted."
                confirmLabel="Delete settlement"
                isLoading={settlementMutationLoading}
                error={deleteSettlementItem ? settlementError?.message : null}
                onConfirm={confirmDeleteSettlement}
                onClose={() => { setDeleteSettlementItem(null); dispatch(clearSettlementFeedback()) }}
              />
            </>
          )}

          <GroupFormModal
            open={editOpen}
            onClose={() => { setEditOpen(false); dispatch(clearGroupFeedback()) }}
            onSubmit={(values) => submitUpdate(values as UpdateGroupRequest)}
            isLoading={mutationLoading}
            error={editOpen ? error?.message : null}
            group={current}
          />
          <Modal open={memberOpen} title="Invite member" description="The user must accept the invitation before joining this group." onClose={() => { setMemberOpen(false); dispatch(clearGroupFeedback()) }}>
            <form onSubmit={memberForm.handleSubmit(submitMember)} className="space-y-4">
              {error && <Alert tone="danger" title="Invitation failed">{error.message}</Alert>}
              <Input
                id="member-email"
                label="Email address"
                type="email"
                placeholder="member@example.com"
                error={memberForm.formState.errors.email?.message}
                {...memberForm.register('email')}
              />
              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" disabled={mutationLoading} onClick={() => { setMemberOpen(false); dispatch(clearGroupFeedback()) }}>Cancel</Button>
                <Button type="submit" isLoading={mutationLoading}>Send invitation</Button>
              </div>
            </form>
          </Modal>
          <ConfirmationDialog
            open={removeUserId !== null}
            title="Remove member"
            description={`Remove ${removeMember?.fullName ?? 'this member'} from the group? Members with unsettled balances cannot be removed.`}
            confirmLabel="Remove"
            isLoading={mutationLoading}
            error={removeUserId !== null ? error?.message : null}
            onConfirm={confirmRemoveMember}
            onClose={() => { setRemoveUserId(null); dispatch(clearGroupFeedback()) }}
          />
          <ConfirmationDialog
            open={deleteOpen}
            title="Delete group"
            description="This permanently removes the group and its settled history. Deletion is blocked if any member still has an unsettled balance."
            confirmLabel="Delete group"
            isLoading={mutationLoading}
            error={deleteOpen ? error?.message : null}
            onConfirm={confirmDelete}
            onClose={() => { setDeleteOpen(false); dispatch(clearGroupFeedback()) }}
          />
        </>
      ) : (
        <Card>
          <EmptyState icon={<Users className="h-5 w-5" />} title="Group unavailable" description="The group could not be loaded." />
        </Card>
      )}
    </AppShell>
  )
}
