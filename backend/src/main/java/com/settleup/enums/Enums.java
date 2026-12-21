package com.settleup.enums;

public class Enums {
    public enum GroupCategory { TRIP, HOME, FRIENDS, OFFICE, OTHER }
    public enum GroupRole { ADMIN, MEMBER }
    public enum SplitType { EQUAL, EXACT, PERCENTAGE }
    public enum ExpenseCategory { FOOD, TRAVEL, SHOPPING, RENT, UTILITIES, ENTERTAINMENT, HEALTH, OTHER }
    public enum SettlementPaymentMethod { CASH, UPI, BANK_TRANSFER, OTHER }
    public enum WalletStatus { ACTIVE, BLOCKED }
    public enum WalletTransactionType { TRANSFER, ADMIN_CREDIT }
    public enum WalletTransactionStatus { SUCCESS, FAILED }
    public enum TransactionDirection { DEBIT, CREDIT }
    public enum BalanceStatus { OWES, GETS_BACK, SETTLED }
    public enum UserRole { USER, ADMIN }
}
