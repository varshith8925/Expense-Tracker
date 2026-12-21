import type {
  TransactionDirection,
  WalletStatus,
  WalletTransactionStatus,
  WalletTransactionType,
} from '../../types/enums'

export interface Wallet {
  walletId: string
  userId: string
  balance: string
  currency: string
  status: WalletStatus
}

export interface SetPinRequest {
  pin: string
  confirmPin: string
}

export interface ChangePinRequest {
  currentPin: string
  newPin: string
  confirmNewPin: string
}

export interface TransferRequest {
  receiverId: string
  groupId: string | null
  amount: string
  transactionPin: string
  idempotencyKey: string
}

export interface TransferResult {
  transactionId: string
  senderId: string
  receiverId: string
  amount: string
  status: WalletTransactionStatus
  transactionDate: string
}

export interface WalletTransaction {
  transactionId: string
  type: WalletTransactionType
  direction: TransactionDirection
  counterpartyId: string
  counterpartyName: string
  amount: string
  status: WalletTransactionStatus
  transactionDate: string
}

export interface WalletTransactionPage {
  content: WalletTransaction[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
