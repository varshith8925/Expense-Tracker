export const GroupCategory = {
  TRIP: 'TRIP',
  HOME: 'HOME',
  FRIENDS: 'FRIENDS',
  OFFICE: 'OFFICE',
  OTHER: 'OTHER',
} as const
export type GroupCategory = (typeof GroupCategory)[keyof typeof GroupCategory]

export const GroupRole = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
} as const
export type GroupRole = (typeof GroupRole)[keyof typeof GroupRole]

export const SplitType = {
  EQUAL: 'EQUAL',
  EXACT: 'EXACT',
  PERCENTAGE: 'PERCENTAGE',
} as const
export type SplitType = (typeof SplitType)[keyof typeof SplitType]

export const ExpenseCategory = {
  FOOD: 'FOOD',
  TRAVEL: 'TRAVEL',
  SHOPPING: 'SHOPPING',
  RENT: 'RENT',
  UTILITIES: 'UTILITIES',
  ENTERTAINMENT: 'ENTERTAINMENT',
  HEALTH: 'HEALTH',
  OTHER: 'OTHER',
} as const
export type ExpenseCategory = (typeof ExpenseCategory)[keyof typeof ExpenseCategory]

export const SettlementPaymentMethod = {
  CASH: 'CASH',
  UPI: 'UPI',
  BANK_TRANSFER: 'BANK_TRANSFER',
  OTHER: 'OTHER',
} as const
export type SettlementPaymentMethod =
  (typeof SettlementPaymentMethod)[keyof typeof SettlementPaymentMethod]

export const BalanceStatus = {
  OWES: 'OWES',
  GETS_BACK: 'GETS_BACK',
  SETTLED: 'SETTLED',
} as const
export type BalanceStatus = (typeof BalanceStatus)[keyof typeof BalanceStatus]

export const WalletStatus = {
  ACTIVE: 'ACTIVE',
  BLOCKED: 'BLOCKED',
} as const
export type WalletStatus = (typeof WalletStatus)[keyof typeof WalletStatus]

export const WalletTransactionType = {
  TRANSFER: 'TRANSFER',
  ADMIN_CREDIT: 'ADMIN_CREDIT',
} as const
export type WalletTransactionType =
  (typeof WalletTransactionType)[keyof typeof WalletTransactionType]

export const WalletTransactionStatus = {
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
} as const
export type WalletTransactionStatus =
  (typeof WalletTransactionStatus)[keyof typeof WalletTransactionStatus]

export const TransactionDirection = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT',
} as const
export type TransactionDirection =
  (typeof TransactionDirection)[keyof typeof TransactionDirection]
