import type { ExpenseCategory, SplitType } from '../../types/enums'

export interface ExpenseParticipantInput {
  userId: string
  amount?: string
  percentage?: string
}

export interface ExpenseRequest {
  title: string
  description?: string
  totalAmount: string
  paidBy: string
  splitType: SplitType
  category: ExpenseCategory
  expenseDate: string
  participants: ExpenseParticipantInput[]
}

export interface ExpenseSummary {
  id: string
  title: string
  description?: string
  totalAmount: string
  paidBy: { id: string; fullName: string }
  splitType: SplitType
  category: ExpenseCategory
  expenseDate: string
  createdAt?: string
  createdBy?: string
}

export interface ExpenseParticipantShare {
  userId?: string
  id?: string
  fullName?: string
  name?: string
  shareAmount?: string
  amount?: string
  percentage?: string
}

export interface ExpenseDetail extends ExpenseSummary {
  participants?: ExpenseParticipantShare[]
  participantShares?: ExpenseParticipantShare[]
  shares?: ExpenseParticipantShare[]
}

export interface ExpensePage {
  content: ExpenseSummary[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
