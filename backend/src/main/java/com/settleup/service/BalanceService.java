package com.settleup.service;

import com.settleup.entity.*;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.util.*;

@Service
public class BalanceService {
    private final ExpenseRepository expenses;
    private final SettlementRepository settlements;
    private final GroupMemberRepository members;

    public BalanceService(ExpenseRepository expenses, SettlementRepository settlements, GroupMemberRepository members) {
        this.expenses = expenses;
        this.settlements = settlements;
        this.members = members;
    }

    public static BigDecimal groupNet(UUID gid, UUID uid, ExpenseRepository expenses, SettlementRepository settlements) {
        return groupNet(uid, expenses.findByGroupId(gid), settlements.findByGroupId(gid));
    }

    public static BigDecimal groupNet(UUID uid, List<Expense> groupExpenses, List<Settlement> groupSettlements) {
        BigDecimal net = BigDecimal.ZERO;
        for (Expense e : groupExpenses) {
            if (e.getPaidBy().getId().equals(uid)) {
                net = net.add(e.getTotalAmount());
            }
            for (ExpenseSplit s : e.getSplits()) {
                if (s.getUser().getId().equals(uid)) {
                    net = net.subtract(s.getShareAmount());
                }
            }
        }
        for (Settlement s : groupSettlements) {
            if (s.getPaidBy().getId().equals(uid)) {
                net = net.add(s.getAmount());
            }
            if (s.getReceivedBy().getId().equals(uid)) {
                net = net.subtract(s.getAmount());
            }
        }
        return net.setScale(2, RoundingMode.HALF_UP);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> group(UUID gid, UUID uid) {
        List<Expense> groupExpenses = expenses.findByGroupId(gid);
        List<Settlement> groupSettlements = settlements.findByGroupId(gid);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("groupId", gid.toString());
        List<Map<String, Object>> balances = new ArrayList<>();
        for (GroupMember m : members.findByGroupId(gid)) {
            User u = m.getUser();
            UUID id = u.getId();
            BigDecimal paid = BigDecimal.ZERO;
            BigDecimal share = BigDecimal.ZERO;
            for (Expense e : groupExpenses) {
                if (e.getPaidBy().getId().equals(id)) {
                    paid = paid.add(e.getTotalAmount());
                }
                for (ExpenseSplit s : e.getSplits()) {
                    if (s.getUser().getId().equals(id)) {
                        share = share.add(s.getShareAmount());
                    }
                }
            }
            BigDecimal paidSettlement = BigDecimal.ZERO;
            BigDecimal receivedSettlement = BigDecimal.ZERO;
            for (Settlement s : groupSettlements) {
                if (s.getPaidBy().getId().equals(id)) {
                    paidSettlement = paidSettlement.add(s.getAmount());
                }
                if (s.getReceivedBy().getId().equals(id)) {
                    receivedSettlement = receivedSettlement.add(s.getAmount());
                }
            }
            BigDecimal net = paid.subtract(share).add(paidSettlement).subtract(receivedSettlement)
                    .setScale(2, RoundingMode.HALF_UP);
            Map<String, Object> x = new LinkedHashMap<>();
            x.put("userId", id.toString());
            x.put("fullName", u.getFullName());
            x.put("totalPaid", Money.str(paid));
            x.put("totalShare", Money.str(share));
            x.put("totalSettlementsPaid", Money.str(paidSettlement));
            x.put("totalSettlementsReceived", Money.str(receivedSettlement));
            x.put("netBalance", Money.str(net));
            x.put("status", net.compareTo(BigDecimal.ZERO) < 0 ? "OWES"
                    : net.compareTo(BigDecimal.ZERO) > 0 ? "GETS_BACK" : "SETTLED");
            balances.add(x);
        }
        data.put("balances", balances);
        return data;
    }

    public static BigDecimal pairOutstanding(UUID gid, UUID payer, UUID receiver,
            ExpenseRepository expenses, SettlementRepository settlements) {
        return pairOutstanding(payer, receiver, expenses.findByGroupId(gid), settlements.findByGroupId(gid));
    }

    public static BigDecimal pairOutstanding(UUID payer, UUID receiver,
            List<Expense> groupExpenses, List<Settlement> groupSettlements) {
        BigDecimal amount = BigDecimal.ZERO;
        for (Expense e : groupExpenses) {
            if (e.getPaidBy().getId().equals(receiver)) {
                for (ExpenseSplit s : e.getSplits()) {
                    if (s.getUser().getId().equals(payer)) {
                        amount = amount.add(s.getShareAmount());
                    }
                }
            }
            if (e.getPaidBy().getId().equals(payer)) {
                for (ExpenseSplit s : e.getSplits()) {
                    if (s.getUser().getId().equals(receiver)) {
                        amount = amount.subtract(s.getShareAmount());
                    }
                }
            }
        }
        for (Settlement s : groupSettlements) {
            if (s.getPaidBy().getId().equals(payer) && s.getReceivedBy().getId().equals(receiver)) {
                amount = amount.subtract(s.getAmount());
            }
            if (s.getPaidBy().getId().equals(receiver) && s.getReceivedBy().getId().equals(payer)) {
                amount = amount.add(s.getAmount());
            }
        }
        return amount.max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Maximum valid settlement amount from payer to receiver within a group.
     * Supports BOTH direct pairwise repayments AND simplified debt repayments
     * where payer has a negative net balance and receiver has a positive net balance.
     */
    public static BigDecimal maxSettleable(UUID gid, UUID payer, UUID receiver,
            ExpenseRepository expenses, SettlementRepository settlements) {
        List<Expense> groupExpenses = expenses.findByGroupId(gid);
        List<Settlement> groupSettlements = settlements.findByGroupId(gid);
        BigDecimal direct = pairOutstanding(payer, receiver, groupExpenses, groupSettlements);
        BigDecimal payerNet = groupNet(payer, groupExpenses, groupSettlements);
        BigDecimal receiverNet = groupNet(receiver, groupExpenses, groupSettlements);
        BigDecimal simplified = BigDecimal.ZERO;
        if (payerNet.compareTo(BigDecimal.ZERO) < 0 && receiverNet.compareTo(BigDecimal.ZERO) > 0) {
            simplified = payerNet.negate().min(receiverNet);
        }
        return direct.max(simplified).setScale(2, RoundingMode.HALF_UP);
    }
}
