import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import dashboardReducer from '../features/dashboard/dashboardSlice'
import groupReducer from '../features/groups/groupSlice'
import expenseReducer from '../features/expenses/expenseSlice'
import balanceReducer from '../features/balances/balanceSlice'
import settlementReducer from '../features/settlements/settlementSlice'
import walletReducer from '../features/wallet/walletSlice'
import notificationReducer from '../features/notifications/notificationSlice'

const appReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  groups: groupReducer,
  expenses: expenseReducer,
  balances: balanceReducer,
  settlements: settlementReducer,
  wallet: walletReducer,
  notifications: notificationReducer,
})

const rootReducer = (state: ReturnType<typeof appReducer> | undefined, action: UnknownAction) => {
  // Reset cached user state on logout/unauthorized so switching accounts never flashes stale data
  if (action.type === 'auth/logout' || action.type === 'auth/unauthorized') {
    return appReducer(undefined, action)
  }
  return appReducer(state, action)
}

export const store = configureStore({
  reducer: rootReducer,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
