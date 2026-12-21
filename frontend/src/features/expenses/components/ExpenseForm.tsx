import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check, X } from 'lucide-react'
import { Alert, Button, Input, Modal, Select, Textarea } from '../../../components/ui'
import { ExpenseCategory, SplitType } from '../../../types/enums'
import type { GroupMember } from '../../groups/groupTypes'
import type { ExpenseDetail, ExpenseRequest } from '../expenseTypes'
import { normalizePercentage, parseDecimalPaise, paiseToDecimal } from '../../../utils/money'

interface FormValues {
  title: string
  description: string
  totalAmount: string
  paidBy: string
  splitType: keyof typeof SplitType
  category: keyof typeof ExpenseCategory
  expenseDate: string
}

const baseSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(100),
  description: z.string().trim().max(500),
  totalAmount: z.string().refine((value) => {
    const paise = parseDecimalPaise(value)
    return paise !== null && paise > 0n
  }, 'Enter a valid amount greater than zero'),
  paidBy: z.string().min(1, 'Select who paid'),
  splitType: z.enum(['EQUAL', 'EXACT', 'PERCENTAGE']),
  category: z.enum(['FOOD', 'TRAVEL', 'SHOPPING', 'RENT', 'UTILITIES', 'ENTERTAINMENT', 'HEALTH', 'OTHER']),
  expenseDate: z.string().min(1, 'Select an expense date'),
})

export function ExpenseForm({
  open,
  onClose,
  members,
  expense,
  isLoading,
  error,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  members: GroupMember[]
  expense?: ExpenseDetail | null
  isLoading: boolean
  error?: string | null
  onSubmit: (payload: ExpenseRequest) => void
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [amounts, setAmounts] = useState<Record<string, string>>({})
  const [percentages, setPercentages] = useState<Record<string, string>>({})
  const [splitError, setSplitError] = useState('')
  const { register, handleSubmit, watch, reset, setError, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      totalAmount: '',
      paidBy: '',
      splitType: 'EQUAL',
      category: 'OTHER',
      expenseDate: new Date().toISOString().slice(0, 10),
    },
  })

  const splitType = watch('splitType')
  const totalAmount = watch('totalAmount')

  useEffect(() => {
    if (!open) return
    if (expense) {
      reset({
        title: expense.title,
        description: expense.description ?? '',
        totalAmount: expense.totalAmount,
        paidBy: expense.paidBy.id,
        splitType: expense.splitType,
        category: expense.category,
        expenseDate: expense.expenseDate,
      })
      const shares = expense.participantShares ?? expense.participants ?? expense.shares ?? []
      setSelectedIds(shares.map((share) => share.userId ?? share.id).filter((id): id is string => Boolean(id)))
      setAmounts(Object.fromEntries(shares.map((share) => [share.userId ?? share.id, share.amount ?? share.shareAmount ?? ''])))
      setPercentages(Object.fromEntries(shares.map((share) => [share.userId ?? share.id, share.percentage ?? ''])))
    } else {
      reset({
        title: '',
        description: '',
        totalAmount: '',
        paidBy: members[0]?.userId ?? '',
        splitType: 'EQUAL',
        category: 'OTHER',
        expenseDate: new Date().toISOString().slice(0, 10),
      })
      setSelectedIds(members.map((member) => member.userId))
      setAmounts({})
      setPercentages({})
    }
    setSplitError('')
  }, [open, expense, members, reset])

  const toggleParticipant = (userId: string) => {
    setSelectedIds((ids) => ids.includes(userId) ? ids.filter((id) => id !== userId) : [...ids, userId])
  }

  const selectedMembers = useMemo(
    () => members.filter((member) => selectedIds.includes(member.userId)),
    [members, selectedIds],
  )

  const equalShare = useMemo(() => {
    const paise = parseDecimalPaise(totalAmount)
    if (paise === null || paise <= 0n || selectedMembers.length === 0) return null
    const base = paise / BigInt(selectedMembers.length)
    return paiseToDecimal(base)
  }, [totalAmount, selectedMembers.length])

  const exactTotal = useMemo(() => {
    let total = 0n
    for (const member of selectedMembers) {
      const paise = parseDecimalPaise(amounts[member.userId] ?? '')
      if (paise === null) return null
      total += paise
    }
    return total
  }, [amounts, selectedMembers])

  const percentageTotal = useMemo(() => {
    let total = 0n
    for (const member of selectedMembers) {
      const percentage = normalizePercentage(percentages[member.userId] ?? '')
      if (percentage === null) return null
      total += percentage
    }
    return total
  }, [percentages, selectedMembers])

  const submit = (values: FormValues) => {
    const result = baseSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (typeof field === 'string' && field in values) {
          setError(field as keyof FormValues, { message: issue.message })
        }
      })
      return
    }
    if (selectedIds.length === 0) {
      setSplitError('Select at least one participant')
      return
    }
    if (selectedIds.some((id) => !members.some((member) => member.userId === id))) {
      setSplitError('Participants must belong to this group')
      return
    }

    const participants = selectedMembers.map((member) => {
      if (result.data.splitType === 'EXACT') {
        return { userId: member.userId, amount: paiseToDecimal(parseDecimalPaise(amounts[member.userId] ?? '') ?? -1n) }
      }
      if (result.data.splitType === 'PERCENTAGE') {
        const raw = percentages[member.userId]?.trim()
        return { userId: member.userId, percentage: raw ? (normalizePercentage(raw) === null ? '' : raw) : '' }
      }
      return { userId: member.userId }
    })

    if (result.data.splitType === 'EXACT') {
      const totalPaise = parseDecimalPaise(result.data.totalAmount)
      if (exactTotal === null) {
        setSplitError('Enter a valid amount for every participant')
        return
      }
      if (totalPaise === null || exactTotal !== totalPaise) {
        setSplitError(`Participant amounts must equal ${paiseToDecimal(totalPaise ?? 0n)}`)
        return
      }
    }

    if (result.data.splitType === 'PERCENTAGE') {
      if (percentageTotal === null) {
        setSplitError('Enter a valid percentage for every participant')
        return
      }
      if (percentageTotal !== 10000n) {
        setSplitError('Participant percentages must total 100.00')
        return
      }
    }

    onSubmit({
      title: result.data.title,
      description: result.data.description,
      totalAmount: result.data.totalAmount,
      paidBy: result.data.paidBy,
      splitType: result.data.splitType,
      category: result.data.category,
      expenseDate: result.data.expenseDate,
      participants,
    })
  }

  return (
    <Modal open={open} title={expense ? 'Edit expense' : 'Add expense'} description="Split expenses accurately across group members." onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        {error && <Alert tone="danger" title="Unable to save expense">{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="expense-title" label="Expense title" placeholder="Dinner" error={errors.title?.message} {...register('title')} />
          <Input id="expense-date" label="Expense date" type="date" error={errors.expenseDate?.message} {...register('expenseDate')} />
        </div>
        <Textarea id="expense-description" label="Description" placeholder="Optional details" error={errors.description?.message} {...register('description')} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input id="expense-amount" label="Total amount (₹)" placeholder="1200.00" error={errors.totalAmount?.message} {...register('totalAmount')} />
          <Select id="expense-paid-by" label="Paid by" error={errors.paidBy?.message} {...register('paidBy')}>
            <option value="">Select member</option>
            {members.map((member) => <option key={member.userId} value={member.userId}>{member.fullName}</option>)}
          </Select>
          <Select id="expense-category" label="Category" {...register('category')}>
            {Object.values(ExpenseCategory).map((category) => <option key={category} value={category}>{category}</option>)}
          </Select>
        </div>
        <Select id="expense-split-type" label="Split type" {...register('splitType')}>
          {Object.values(SplitType).map((type) => <option key={type} value={type}>{type}</option>)}
        </Select>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Participants</p>
          <div className="grid max-h-44 gap-2 overflow-y-auto rounded-xl border border-[var(--border)] p-2">
            {members.map((member) => {
              const selected = selectedIds.includes(member.userId)
              return (
                <button
                  type="button"
                  key={member.userId}
                  onClick={() => toggleParticipant(member.userId)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${selected ? 'bg-[#edf1f6] text-[#233451]' : 'hover:bg-slate-50'}`}
                >
                  <span>
                    <span className="block font-semibold">{member.fullName}</span>
                    <span className="block text-xs text-slate-500">{member.email}</span>
                  </span>
                  {selected ? <Check className="h-4 w-4" /> : <X className="h-4 w-4 text-slate-300" />}
                </button>
              )
            })}
          </div>
        </div>

        {splitType === 'EQUAL' && selectedMembers.length > 0 && (
          <Alert tone="info" title="Estimated equal share">
            {equalShare ? `${paiseToDecimal(parseDecimalPaise(totalAmount) ?? 0n)} split across ${selectedMembers.length} members is ₹${equalShare} each (estimated).` : 'Enter a valid total amount.'}
          </Alert>
        )}

        {splitType === 'EXACT' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {selectedMembers.map((member) => (
              <Input
                key={member.userId}
                id={`exact-${member.userId}`}
                label={`${member.fullName} amount`}
                placeholder="0.00"
                value={amounts[member.userId] ?? ''}
                onChange={(event) => setAmounts((values) => ({ ...values, [member.userId]: event.target.value }))}
              />
            ))}
          </div>
        )}

        {splitType === 'PERCENTAGE' && (
          <div className="grid gap-3 sm:grid-cols-2">
            {selectedMembers.map((member) => {
              const paise = parseDecimalPaise(totalAmount)
              const percent = normalizePercentage(percentages[member.userId] ?? '')
              const estimate = paise !== null && percent !== null
                ? paiseToDecimal(paise * percent / 10000n)
                : '0.00'
              return (
                <div key={member.userId}>
                  <Input
                    id={`percentage-${member.userId}`}
                    label={`${member.fullName} (%)`}
                    placeholder="0.00"
                    value={percentages[member.userId] ?? ''}
                    onChange={(event) => setPercentages((values) => ({ ...values, [member.userId]: event.target.value }))}
                  />
                  <p className="mt-1 text-xs text-slate-500">Estimated share: ₹{estimate}</p>
                </div>
              )
            })}
          </div>
        )}
        {splitError && <Alert tone="danger">{splitError}</Alert>}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{expense ? 'Save changes' : 'Create expense'}</Button>
        </div>
      </form>
    </Modal>
  )
}
