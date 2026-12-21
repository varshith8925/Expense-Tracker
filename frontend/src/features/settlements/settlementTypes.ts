import type { SettlementPaymentMethod } from '../../types/enums'

export interface SettlementRequest {
  paidBy: string
  receivedBy: string
  paidByName?: string
  receivedByName?: string
  amount: string
  paymentMethod: SettlementPaymentMethod
  paymentDate: string
  transactionReference: string | null
  notes: string
}

export interface Settlement {
  id: string
  groupId: string
  paidBy: string
  receivedBy: string
  paidByName?: string
  receivedByName?: string
  amount: string
  paymentMethod: SettlementPaymentMethod
  paymentDate: string
  status?: string
  transactionReference?: string | null
  notes?: string
}

export interface SettlementPage {
  content: Settlement[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
