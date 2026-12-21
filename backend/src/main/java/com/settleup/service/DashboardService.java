package com.settleup.service;

import com.settleup.entity.*;
import com.settleup.enums.TransactionDirection;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class DashboardService {
    private final GroupMemberRepository members;
    private final ExpenseRepository expenses;
    private final SettlementRepository settlements;
    private final WalletTransactionRepository walletTransactions;

    public DashboardService(GroupMemberRepository members, ExpenseRepository expenses,
            SettlementRepository settlements, WalletTransactionRepository walletTransactions) {
        this.members = members;
        this.expenses = expenses;
        this.settlements = settlements;
        this.walletTransactions = walletTransactions;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> dashboard(UUID uid) {
        Set<UUID> groupIds = new LinkedHashSet<>();
        for (GroupMember m : members.findByUserId(uid)) {
            groupIds.add(m.getGroup().getId());
        }

        BigDecimal owe = BigDecimal.ZERO;
        BigDecimal owed = BigDecimal.ZERO;
        BigDecimal totalExpenses = BigDecimal.ZERO;
        BigDecimal totalSettlements = BigDecimal.ZERO;

        for (UUID gid : groupIds) {
            List<Expense> groupExpenses = expenses.findByGroupId(gid);
            List<Settlement> groupSettlements = settlements.findByGroupId(gid);
            BigDecimal net = BalanceService.groupNet(uid, groupExpenses, groupSettlements);
            if (net.compareTo(BigDecimal.ZERO) < 0) {
                owe = owe.add(net.negate());
            } else if (net.compareTo(BigDecimal.ZERO) > 0) {
                owed = owed.add(net);
            }
            for (Expense e : groupExpenses) {
                totalExpenses = totalExpenses.add(e.getTotalAmount());
            }
            for (Settlement s : groupSettlements) {
                totalSettlements = totalSettlements.add(s.getAmount());
            }
        }

        List<Map<String, Object>> recentExpenses = new ArrayList<>();
        if (!groupIds.isEmpty()) {
            Pageable topFive = PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt"));
            for (Expense e : expenses.findByGroupIdIn(groupIds, topFive).getContent()) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", e.getId().toString());
                item.put("groupId", e.getGroup().getId().toString());
                item.put("groupName", e.getGroup().getName());
                item.put("title", e.getTitle());
                item.put("totalAmount", Money.str(e.getTotalAmount()));
                item.put("paidByName", e.getPaidBy().getFullName());
                item.put("category", e.getCategory().name());
                item.put("expenseDate", e.getExpenseDate());
                recentExpenses.add(item);
            }
        }

        List<Map<String, Object>> recentSettlements = new ArrayList<>();
        Pageable topFiveSettlements = PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt"));
        for (Settlement s : settlements.findByPaidByIdOrReceivedById(uid, uid, topFiveSettlements).getContent()) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", s.getId().toString());
            item.put("groupId", s.getGroup().getId().toString());
            item.put("groupName", s.getGroup().getName());
            item.put("paidByName", s.getPaidBy().getFullName());
            item.put("receivedByName", s.getReceivedBy().getFullName());
            item.put("amount", Money.str(s.getAmount()));
            item.put("paymentMethod", s.getPaymentMethod().name());
            item.put("paymentDate", s.getPaymentDate());
            recentSettlements.add(item);
        }

        List<Map<String, Object>> recentTransactions = new ArrayList<>();
        Pageable topFiveTx = PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt"));
        for (WalletTransaction t : walletTransactions.findByUserId(uid, topFiveTx).getContent()) {
            boolean debit = t.getSenderWallet() != null && t.getSenderWallet().getUser().getId().equals(uid);
            Wallet cp = debit ? t.getReceiverWallet() : t.getSenderWallet();
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("transactionId", t.getId().toString());
            item.put("type", t.getType().name());
            item.put("direction", debit ? TransactionDirection.DEBIT.name() : TransactionDirection.CREDIT.name());
            item.put("counterpartyName", cp == null ? "System" : cp.getUser().getFullName());
            item.put("amount", Money.str(t.getAmount()));
            item.put("status", t.getStatus().name());
            item.put("transactionDate", t.getCreatedAt());
            recentTransactions.add(item);
        }

        Map<String, Object> d = new LinkedHashMap<>();
        d.put("youOwe", Money.str(owe));
        d.put("youAreOwed", Money.str(owed));
        d.put("netBalance", Money.str(owed.subtract(owe)));
        d.put("totalExpenses", Money.str(totalExpenses));
        d.put("activeGroups", groupIds.size());
        d.put("totalSettlements", Money.str(totalSettlements));
        d.put("recentExpenses", recentExpenses);
        d.put("recentSettlements", recentSettlements);
        d.put("recentTransactions", recentTransactions);
        return d;
    }
}
