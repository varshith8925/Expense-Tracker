import axiosInstance from '../../api/axiosInstance'
import type { ApiSuccessResponse } from '../../types/api'
import type {
  ChangePinRequest,
  SetPinRequest,
  TransferRequest,
  TransferResult,
  Wallet,
  WalletTransaction,
  WalletTransactionPage,
} from './walletTypes'

export const walletApi = {
  getWallet: () =>
    axiosInstance.get<ApiSuccessResponse<Wallet>>('/wallets/me'),
  setPin: (payload: SetPinRequest) =>
    axiosInstance.post<ApiSuccessResponse<unknown>>('/wallets/pin/set', payload),
  changePin: (payload: ChangePinRequest) =>
    axiosInstance.patch<ApiSuccessResponse<unknown>>('/wallets/pin', payload),
  transfer: (payload: TransferRequest) =>
    axiosInstance.post<ApiSuccessResponse<TransferResult>>('/wallets/transfer', payload),
  getTransactions: (page: number, size: number, type?: string, status?: string) =>
    axiosInstance.get<ApiSuccessResponse<WalletTransactionPage>>('/wallets/transactions', {
      params: {
        page,
        size,
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
      },
    }),
  getTransaction: (transactionId: string) =>
    axiosInstance.get<ApiSuccessResponse<WalletTransaction>>(`/wallets/transactions/${transactionId}`),
  addDemoCredits: (userId: string, amount: string, reason: string) =>
    axiosInstance.post<ApiSuccessResponse<{ userId: string; creditedAmount: string; currentBalance: string }>>(
      `/admin/wallets/${userId}/credits`,
      { amount, reason },
    ),
}
