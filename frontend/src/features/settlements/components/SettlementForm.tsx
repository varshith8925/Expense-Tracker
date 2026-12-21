import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert, Button, Input, Modal, Select, Textarea } from '../../../components/ui'
import { SettlementPaymentMethod } from '../../../types/enums'
import type { GroupMember } from '../../groups/groupTypes'
import type { SettlementRequest } from '../settlementTypes'
import { parseDecimalPaise } from '../../../utils/money'
import { useAppSelector } from '../../../hooks/redux'

const schema = z.object({
  paidBy: z.string().min(1, 'Select payer'),
  receivedBy: z.string().min(1, 'Select receiver'),
  amount: z.string().refine((value) => {
    const paise = parseDecimalPaise(value)
    return paise !== null && paise > 0n
  }, 'Enter a positive amount'),
  paymentMethod: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  paymentDate: z.string().min(1, 'Select a payment date'),
  transactionReference: z.string().trim(),
  notes: z.string().trim(),
}).refine((value) => value.paidBy !== value.receivedBy, {
  message: 'Payer and receiver must be different',
  path: ['receivedBy'],
})

type FormValues = z.infer<typeof schema>
const today = () => new Date().toISOString().slice(0, 10)

export function SettlementForm({
  open,
  members,
  initial,
  isLoading,
  error,
  outstandingAmount,
  onClose,
  onSubmit,
}: {
  open: boolean
  members: GroupMember[]
  initial?: Partial<SettlementRequest> | null
  isLoading: boolean
  error?: string | null
  outstandingAmount?: string
  onClose: () => void
  onSubmit: (payload: SettlementRequest) => void
}) {
  const authUser = useAppSelector((state) => state.auth.user)
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      paidBy: '',
      receivedBy: '',
      amount: '',
      paymentMethod: 'CASH',
      paymentDate: today(),
      transactionReference: '',
      notes: '',
    },
  })

  const receivers = members.filter((member) => member.userId !== authUser?.id)

  useEffect(() => {
    if (open) {
      reset({
        paidBy: authUser?.id ?? initial?.paidBy ?? '',
        receivedBy: initial?.receivedBy ?? '',
        amount: initial?.amount ?? '',
        paymentMethod: initial?.paymentMethod ?? 'CASH',
        paymentDate: initial?.paymentDate ?? today(),
        transactionReference: initial?.transactionReference ?? '',
        notes: initial?.notes ?? '',
      })
    }
  }, [open, initial, reset, authUser?.id])

  const submit = (values: FormValues) => {
    const result = schema.safeParse({
      ...values,
      paidBy: authUser?.id ?? values.paidBy,
    })
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'paidBy' || field === 'receivedBy' || field === 'amount' || field === 'paymentMethod' || field === 'paymentDate') {
          setError(field, { message: issue.message })
        }
      })
      return
    }
    const amountPaise = parseDecimalPaise(result.data.amount)
    if (amountPaise === null) return
    if (initial?.receivedBy && result.data.receivedBy === initial.receivedBy && outstandingAmount) {
      const outstandingPaise = parseDecimalPaise(outstandingAmount)
      if (outstandingPaise !== null && amountPaise > outstandingPaise) {
        setError('amount', { message: `Amount exceeds the outstanding debt of ₹${outstandingAmount}` })
        return
      }
    }
    onSubmit({
      ...result.data,
      transactionReference: result.data.transactionReference || null,
    })
  }

  return (
    <Modal open={open} title="Record settlement" description="Record a repayment that was made outside SettleUp or separately." onClose={onClose}>
      <Alert tone="warning" title="Manual settlement">Recording this form confirms that a repayment was made; it does not transfer money.</Alert>
      {error && <div className="mt-3"><Alert tone="danger" title="Settlement failed">{error}</Alert></div>}
      <form className="mt-4 space-y-4" onSubmit={handleSubmit(submit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="settlement-paid-by" label="Paid by (you)" error={errors.paidBy?.message} {...register('paidBy')} disabled>
            {authUser && <option value={authUser.id}>{authUser.fullName}</option>}
          </Select>
          <Select id="settlement-received-by" label="Received by" error={errors.receivedBy?.message} {...register('receivedBy')}>
            <option value="">Select receiver</option>
            {receivers.map((member) => <option key={member.userId} value={member.userId}>{member.fullName}</option>)}
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="settlement-amount" label="Amount (₹)" placeholder="500.00" error={errors.amount?.message} {...register('amount')} />
          <Select id="settlement-method" label="Payment method" {...register('paymentMethod')}>
            {Object.values(SettlementPaymentMethod).map((method) => <option key={method} value={method}>{method}</option>)}
          </Select>
        </div>
        <Input id="settlement-date" label="Payment date" type="date" error={errors.paymentDate?.message} {...register('paymentDate')} />
        <Input id="settlement-reference" label="Transaction reference (optional)" placeholder="UPI or reference number" {...register('transactionReference')} />
        <Textarea id="settlement-notes" label="Notes" placeholder="Partial repayment details" {...register('notes')} />
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" disabled={isLoading} onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Record settlement</Button>
        </div>
      </form>
    </Modal>
  )
}
