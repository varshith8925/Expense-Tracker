import type { BalanceStatus } from '../../types/enums'

export interface MemberBalance {
  userId: string
  fullName: string
  totalPaid: string
  totalShare: string
  totalSettlementsPaid: string
  totalSettlementsReceived: string
  netBalance: string
  status: BalanceStatus
}

export interface GroupBalances {
  groupId: string
  balances: MemberBalance[]
}

export interface SuggestedTransaction {
  fromUserId: string
  fromUserName: string
  toUserId: string
  toUserName: string
  amount: string
}

export interface SimplifiedDebts {
  groupId: string
  totalOutstanding: string
  suggestedTransactions: SuggestedTransaction[]
  numberOfPayments: number
}
