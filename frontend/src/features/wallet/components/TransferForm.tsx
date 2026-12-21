import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert, Button, Input, Modal, Select } from '../../../components/ui'
import type { Wallet } from '../walletTypes'
import type { GroupMember } from '../../groups/groupTypes'
import { parseDecimalPaise, paiseToDecimal } from '../../../utils/money'

export interface TransferFormValues {
  receiverId: string
  groupId: string
  amount: string
  transactionPin: string
}

const schema = z.object({
  receiverId: z.string().min(1, 'Select a receiver'),
  groupId: z.string(),
  amount: z.string().refine((value) => {
    const paise = parseDecimalPaise(value)
    return paise !== null && paise > 0n
  }, 'Enter a positive amount'),
  transactionPin: z.string().regex(/^\d{4}$/, 'Transaction PIN must be 4 digits'),
})

export function TransferForm({
  open,
  wallet,
  members,
  groups,
  initialGroupId,
  initialReceiverId,
  initialAmount,
  outstandingAmount,
  onGroupChange,
  isLoading,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean
  wallet: Wallet | null
  members: GroupMember[]
  groups: Array<{ id: string; name: string }>
  initialGroupId?: string
  initialReceiverId?: string
  initialAmount?: string
  outstandingAmount?: string
  onGroupChange?: (groupId: string) => void
  isLoading: boolean
  error?: string | null
  onClose: () => void
  onSubmit: (values: TransferFormValues) => void
}) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingValues, setPendingValues] = useState<TransferFormValues | null>(null)
  const { register, handleSubmit, reset, watch, setError, formState: { errors } } = useForm<TransferFormValues>({
    defaultValues: {
      receiverId: '',
      groupId: '',
      amount: '',
      transactionPin: '',
    },
  })

  useEffect(() => {
    if (open) reset({
      receiverId: initialReceiverId ?? '',
      groupId: initialGroupId ?? '',
      amount: initialAmount ?? '',
      transactionPin: '',
    })
  }, [open, initialReceiverId, initialGroupId, initialAmount, reset])

  const receiverId = watch('receiverId')
  const selectedGroupId = watch('groupId')
  useEffect(() => {
    if (open && selectedGroupId) {
      onGroupChange?.(selectedGroupId)
    }
  }, [open, selectedGroupId, onGroupChange])
  const receiver = useMemo(() => members.find((member) => member.userId === receiverId), [members, receiverId])

  const submit = (values: TransferFormValues) => {
    const result = schema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => setError(issue.path[0] as keyof TransferFormValues, { message: issue.message }))
      return
    }
    const amountPaise = parseDecimalPaise(result.data.amount)
    if (amountPaise === null) return
    if (wallet && amountPaise > parseDecimalPaise(wallet.balance)!) {
      setError('amount', { message: 'Amount exceeds your available wallet balance' })
      return
    }
    if (result.data.groupId && outstandingAmount) {
      const outstandingPaise = parseDecimalPaise(outstandingAmount)
      if (outstandingPaise !== null && amountPaise > outstandingPaise) {
        setError('amount', { message: 'Amount exceeds the known outstanding debt for this receiver' })
        return
      }
    }
    setPendingValues(result.data)
    setConfirmOpen(true)
  }

  const confirm = () => {
    if (!pendingValues) return
    onSubmit(pendingValues)
  }

  useEffect(() => {
    if (!open) {
      setConfirmOpen(false)
      setPendingValues(null)
    }
  }, [open])

  return (
    <>
      <Modal open={open} title="Send simulated wallet credits" description="Internal credits only; no bank money is transferred." onClose={onClose}>
        {wallet?.status === 'BLOCKED' && <Alert tone="danger" title="Wallet blocked">Transfers are disabled while this wallet is blocked.</Alert>}
        {error && <div className="mt-3"><Alert tone="danger" title="Transfer failed">{error}</Alert></div>}
        <form className="mt-4 space-y-4" onSubmit={handleSubmit(submit)}>
          <Select id="transfer-group" label="Group (optional)" {...register('groupId')}>
            <option value="">No group — ordinary transfer</option>
            {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
          </Select>
          <Select id="transfer-receiver" label="Receiver" error={errors.receiverId?.message} {...register('receiverId')}>
            <option value="">Select receiver</option>
            {members.map((member) => <option key={member.userId} value={member.userId}>{member.fullName}</option>)}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="transfer-amount" label="Amount (₹)" placeholder="500.00" error={errors.amount?.message} {...register('amount')} />
            <Input id="transfer-pin" label="Transaction PIN" type="password" inputMode="numeric" maxLength={4} placeholder="••••" error={errors.transactionPin?.message} {...register('transactionPin')} />
          </div>
          {wallet && <p className="text-sm text-slate-500">Available balance: <span className="font-bold text-slate-800">{paiseToDecimal(parseDecimalPaise(wallet.balance) ?? 0n)}</span></p>}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={wallet?.status !== 'ACTIVE'} isLoading={isLoading}>Review transfer</Button>
          </div>
        </form>
      </Modal>
      <Modal
        open={confirmOpen}
        title="Confirm simulated transfer"
        onClose={() => setConfirmOpen(false)}
        footer={<>
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Go back</Button>
          <Button onClick={confirm} isLoading={isLoading}>Confirm transfer</Button>
        </>}
      >
        {pendingValues && (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-400">Receiver</dt><dd className="mt-1 font-bold">{receiver?.fullName ?? pendingValues.receiverId}</dd></div>
            <div><dt className="text-slate-400">Amount</dt><dd className="mt-1 font-bold">{paiseToDecimal(parseDecimalPaise(pendingValues.amount) ?? 0n)}</dd></div>
            <div><dt className="text-slate-400">Transfer type</dt><dd className="mt-1 font-bold">{pendingValues.groupId ? 'Group repayment' : 'Ordinary transfer'}</dd></div>
            <div><dt className="text-slate-400">Group</dt><dd className="mt-1 font-bold">{groups.find((group) => group.id === pendingValues.groupId)?.name ?? 'None'}</dd></div>
          </dl>
        )}
        {error && <div className="mt-3"><Alert tone="danger" title="Transfer failed">{error}</Alert></div>}
        <div className="mt-3"><Alert tone="warning" title="Simulated credits only" >This updates internal balances only.</Alert></div>
      </Modal>
    </>
  )
}
