export interface RecentExpenseItem {
  id: string
  groupId: string
  groupName: string
  title: string
  totalAmount: string
  paidByName: string
  category: string
  expenseDate: string
}

export interface RecentSettlementItem {
  id: string
  groupId: string
  groupName: string
  paidByName: string
  receivedByName: string
  amount: string
  paymentMethod: string
  paymentDate: string
}

export interface RecentTransactionItem {
  transactionId: string
  type: string
  direction: string
  counterpartyName: string
  amount: string
  status: string
  transactionDate: string
}

export interface DashboardResponse {
  youOwe: string
  youAreOwed: string
  netBalance: string
  totalExpenses: string
  activeGroups: number
  totalSettlements: string
  recentExpenses: RecentExpenseItem[]
  recentSettlements: RecentSettlementItem[]
  recentTransactions: RecentTransactionItem[]
}
