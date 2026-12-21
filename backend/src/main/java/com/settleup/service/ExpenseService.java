package com.settleup.service;

import com.settleup.dto.request.Requests.*;
import com.settleup.entity.*;
import com.settleup.enums.ExpenseCategory;
import com.settleup.enums.GroupRole;
import com.settleup.enums.SplitType;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.*;
import java.util.*;

@Service
public class ExpenseService {
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("expenseDate", "title", "totalAmount", "createdAt");

    private final ExpenseRepository expenses;
    private final ExpenseSplitRepository splits;
    private final UserRepository users;
    private final ExpenseGroupRepository groups;
    private final GroupMemberRepository members;
    private final SettlementRepository settlements;
    private final NotificationService notifications;

    public ExpenseService(
            ExpenseRepository expenses,
            ExpenseSplitRepository splits,
            UserRepository users,
            ExpenseGroupRepository groups,
            GroupMemberRepository members,
            SettlementRepository settlements,
            NotificationService notifications) {
        this.expenses = expenses;
        this.splits = splits;
        this.users = users;
        this.groups = groups;
        this.members = members;
        this.settlements = settlements;
        this.notifications = notifications;
    }

    @Transactional
    public Map<String, Object> create(UUID uid, UUID gid, ExpenseRequest r) {
        ExpenseGroup g = mustMember(uid, gid);
        User payer = users.findById(r.paidBy()).orElseThrow(() -> ApiException.notFound("Payer not found"));
        if (!members.existsByGroupIdAndUserId(gid, payer.getId())) {
            throw ApiException.badRequest("Payer must belong to the group");
        }
        BigDecimal total = Money.of(r.totalAmount());
        if (total.compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.badRequest("Expense amount must be positive");
        }
        Expense e = new Expense();
        e.setGroup(g);
        e.setTitle(r.title().trim());
        e.setDescription(r.description());
        e.setTotalAmount(total);
        e.setPaidBy(payer);
        e.setSplitType(r.splitType());
        e.setCategory(r.category());
        e.setExpenseDate(r.expenseDate());
        e.setCreatedBy(users.findById(uid).orElseThrow());
        e = expenses.save(e);
        buildSplits(e, gid, r);
        for (ExpenseSplit split : e.getSplits()) {
            if (!split.getUser().getId().equals(e.getCreatedBy().getId())) {
                notifications.notify(split.getUser(), "New expense", e.getTitle() + " was added to " + g.getName() + ".");
            }
        }
        return detail(e);
    }

    private void buildSplits(Expense e, UUID gid, ExpenseRequest r) {
        if (r.participants() == null || r.participants().isEmpty()) {
            throw ApiException.badRequest("At least one participant is required");
        }
        Set<UUID> seen = new HashSet<>();
        BigDecimal exact = BigDecimal.ZERO;
        BigDecimal percentage = BigDecimal.ZERO;
        Map<UUID, User> resolvedUsers = new HashMap<>();

        for (ParticipantRequest p : r.participants()) {
            if (!seen.add(p.userId())) {
                throw ApiException.badRequest("Duplicate participant");
            }
            if (!members.existsByGroupIdAndUserId(gid, p.userId())) {
                throw ApiException.badRequest("All participants must belong to the group");
            }
            resolvedUsers.put(p.userId(), users.findById(p.userId()).orElseThrow(() -> ApiException.notFound("Participant not found")));
        }

        if (r.splitType() == SplitType.EXACT) {
            for (ParticipantRequest p : r.participants()) {
                BigDecimal a = Money.of(p.amount());
                if (a.compareTo(BigDecimal.ZERO) < 0) {
                    throw ApiException.badRequest("Participant share amount cannot be negative");
                }
                exact = exact.add(a);
            }
            if (exact.compareTo(e.getTotalAmount()) != 0) {
                throw ApiException.unprocessable("Exact split amounts must equal the total expense");
            }
        }

        if (r.splitType() == SplitType.PERCENTAGE) {
            for (ParticipantRequest p : r.participants()) {
                BigDecimal pct = Money.of(p.percentage());
                if (pct.compareTo(BigDecimal.ZERO) < 0) {
                    throw ApiException.badRequest("Participant percentage cannot be negative");
                }
                percentage = percentage.add(pct);
            }
            if (percentage.compareTo(new BigDecimal("100.00")) != 0) {
                throw ApiException.unprocessable("Percentage split must equal 100%");
            }
        }

        BigDecimal runningTotal = BigDecimal.ZERO;
        int count = r.participants().size();
        for (int i = 0; i < count; i++) {
            ParticipantRequest p = r.participants().get(i);
            BigDecimal share;
            if (r.splitType() == SplitType.EQUAL) {
                BigDecimal base = e.getTotalAmount().divide(new BigDecimal(count), 2, RoundingMode.DOWN);
                share = (i == count - 1)
                        ? e.getTotalAmount().subtract(base.multiply(new BigDecimal(count - 1)))
                        : base;
            } else if (r.splitType() == SplitType.EXACT) {
                share = Money.of(p.amount());
            } else {
                if (i == count - 1) {
                    share = e.getTotalAmount().subtract(runningTotal);
                } else {
                    share = e.getTotalAmount()
                            .multiply(Money.of(p.percentage()))
                            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
                    runningTotal = runningTotal.add(share);
                }
            }
            ExpenseSplit s = new ExpenseSplit();
            s.setExpense(e);
            s.setUser(resolvedUsers.get(p.userId()));
            s.setShareAmount(share);
            if (r.splitType() == SplitType.PERCENTAGE) {
                s.setPercentage(Money.of(p.percentage()));
            }
            // Mutate the Hibernate-managed collection in place to preserve orphanRemoval tracking
            e.getSplits().add(splits.save(s));
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> detail(UUID uid, UUID eid) {
        Expense e = expenses.findById(eid).orElseThrow(() -> ApiException.notFound("Expense not found"));
        mustMember(uid, e.getGroup().getId());
        return detail(e);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> page(UUID uid, UUID gid, int page, int size, String sortBy, String direction, String category) {
        mustMember(uid, gid);
        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "expenseDate";
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(100, size));
        Sort sort = Sort.by(direction.equalsIgnoreCase("ASC") ? Sort.Direction.ASC : Sort.Direction.DESC, safeSortBy);
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);
        Page<Expense> p;
        if (category == null || category.isBlank()) {
            p = expenses.findByGroupId(gid, pageable);
        } else {
            ExpenseCategory parsedCategory;
            try {
                parsedCategory = ExpenseCategory.valueOf(category.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw ApiException.badRequest("Invalid expense category: " + category);
            }
            p = expenses.findByGroupIdAndCategory(gid, parsedCategory, pageable);
        }
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("content", p.getContent().stream().map(this::summary).toList());
        d.put("page", p.getNumber());
        d.put("size", p.getSize());
        d.put("totalElements", p.getTotalElements());
        d.put("totalPages", p.getTotalPages());
        return d;
    }

    @Transactional
    public Map<String, Object> update(UUID uid, UUID eid, ExpenseRequest r) {
        Expense e = expenses.findById(eid).orElseThrow(() -> ApiException.notFound("Expense not found"));
        authorizeMutation(uid, e);
        UUID gid = e.getGroup().getId();
        BigDecimal total = Money.of(r.totalAmount());
        if (total.compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.badRequest("Expense amount must be positive");
        }
        if (!members.existsByGroupIdAndUserId(gid, r.paidBy())) {
            throw ApiException.badRequest("Payer must belong to the group");
        }
        if (hasBlockingSettlements(e)) {
            throw ApiException.unprocessable("This expense cannot be edited because subsequent settlements already cover part of it. Delete the related settlement first.");
        }
        e.setTitle(r.title().trim());
        e.setDescription(r.description());
        e.setTotalAmount(total);
        e.setPaidBy(users.findById(r.paidBy()).orElseThrow());
        e.setSplitType(r.splitType());
        e.setCategory(r.category());
        e.setExpenseDate(r.expenseDate());
        e.getSplits().clear();
        // Flush deletes before inserting updated splits to satisfy unique (expense_id, user_id) constraint
        expenses.saveAndFlush(e);
        buildSplits(e, gid, r);
        return detail(e);
    }

    @Transactional
    public void delete(UUID uid, UUID eid) {
        Expense e = expenses.findById(eid).orElseThrow(() -> ApiException.notFound("Expense not found"));
        authorizeMutation(uid, e);
        if (hasBlockingSettlements(e)) {
            throw ApiException.unprocessable("This expense cannot be deleted because subsequent settlements depend on it. Delete the related settlement first.");
        }
        expenses.delete(e);
    }

    /**
     * Checks whether any settlement involving members of this expense would become overpaid
     * if this expense were removed.
     */
    private boolean hasBlockingSettlements(Expense target) {
        UUID gid = target.getGroup().getId();
        List<Settlement> groupSettlements = settlements.findByGroupId(gid);
        if (groupSettlements.isEmpty()) {
            return false;
        }
        Set<UUID> involvedUsers = new HashSet<>();
        involvedUsers.add(target.getPaidBy().getId());
        for (ExpenseSplit s : target.getSplits()) {
            involvedUsers.add(s.getUser().getId());
        }

        // Only consider settlements involving users in this expense that were recorded after this expense
        List<Settlement> relevant = groupSettlements.stream()
                .filter(s -> involvedUsers.contains(s.getPaidBy().getId()) || involvedUsers.contains(s.getReceivedBy().getId()))
                .filter(s -> !s.getCreatedAt().isBefore(target.getCreatedAt()))
                .toList();
        if (relevant.isEmpty()) {
            return false;
        }

        // Check if removing target would leave any user who already paid a settlement with a positive balance
        // caused by over-settling, OR if a receiver would owe money solely because the expense was removed
        List<Expense> remainingExpenses = expenses.findByGroupId(gid).stream()
                .filter(ex -> !ex.getId().equals(target.getId()))
                .toList();

        for (Settlement s : relevant) {
            UUID payer = s.getPaidBy().getId();
            UUID receiver = s.getReceivedBy().getId();
            // Compute payer's direct debt to receiver from remaining expenses minus other settlements
            BigDecimal directNet = BigDecimal.ZERO;
            for (Expense ex : remainingExpenses) {
                if (ex.getPaidBy().getId().equals(receiver)) {
                    for (ExpenseSplit sp : ex.getSplits()) {
                        if (sp.getUser().getId().equals(payer)) {
                            directNet = directNet.add(sp.getShareAmount());
                        }
                    }
                }
                if (ex.getPaidBy().getId().equals(payer)) {
                    for (ExpenseSplit sp : ex.getSplits()) {
                        if (sp.getUser().getId().equals(receiver)) {
                            directNet = directNet.subtract(sp.getShareAmount());
                        }
                    }
                }
            }
            BigDecimal netSettled = BigDecimal.ZERO;
            for (Settlement st : groupSettlements) {
                if (st.getPaidBy().getId().equals(payer) && st.getReceivedBy().getId().equals(receiver)) {
                    netSettled = netSettled.add(st.getAmount());
                } else if (st.getPaidBy().getId().equals(receiver) && st.getReceivedBy().getId().equals(payer)) {
                    netSettled = netSettled.subtract(st.getAmount());
                }
            }
            // If direct debt is still less than what was settled, also check net group balance before rejecting
            // (for simplified debt settlements)
            if (netSettled.compareTo(BigDecimal.ZERO) > 0 && directNet.compareTo(netSettled) < 0) {
                BigDecimal payerNetRemaining = BalanceService.groupNet(payer, remainingExpenses, groupSettlements);
                BigDecimal receiverNetRemaining = BalanceService.groupNet(receiver, remainingExpenses, groupSettlements);
                if (payerNetRemaining.compareTo(BigDecimal.ZERO) > 0 || receiverNetRemaining.compareTo(BigDecimal.ZERO) < 0) {
                    return true;
                }
            }
        }
        return false;
    }

    private void authorizeMutation(UUID uid, Expense e) {
        mustMember(uid, e.getGroup().getId());
        boolean isCreator = e.getCreatedBy().getId().equals(uid);
        boolean isPayer = e.getPaidBy().getId().equals(uid);
        var membership = members.findByGroupIdAndUserId(e.getGroup().getId(), uid).orElseThrow();
        boolean isAdmin = membership.getRole() == GroupRole.ADMIN || e.getGroup().getCreatedBy().getId().equals(uid);
        if (!isCreator && !isPayer && !isAdmin) {
            throw ApiException.forbidden("Only the expense creator, payer, or group admin can modify this expense");
        }
    }

    private ExpenseGroup mustMember(UUID uid, UUID gid) {
        if (!members.existsByGroupIdAndUserId(gid, uid)) {
            throw ApiException.forbidden("You are not a member of this group");
        }
        return groups.findById(gid).orElseThrow(() -> ApiException.notFound("Group not found"));
    }

    private Map<String, Object> summary(Expense e) {
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("id", e.getId().toString());
        x.put("title", e.getTitle());
        if (e.getDescription() != null) {
            x.put("description", e.getDescription());
        }
        x.put("totalAmount", Money.str(e.getTotalAmount()));
        Map<String, Object> payer = Map.of("id", e.getPaidBy().getId().toString(), "fullName", e.getPaidBy().getFullName());
        x.put("paidBy", payer);
        x.put("createdBy", e.getCreatedBy().getId().toString());
        x.put("splitType", e.getSplitType().name());
        x.put("category", e.getCategory().name());
        x.put("expenseDate", e.getExpenseDate());
        x.put("createdAt", e.getCreatedAt());
        return x;
    }

    private Map<String, Object> detail(Expense e) {
        Map<String, Object> x = summary(e);
        List<Map<String, Object>> shares = new ArrayList<>();
        for (ExpenseSplit s : e.getSplits()) {
            Map<String, Object> y = new LinkedHashMap<>();
            y.put("userId", s.getUser().getId().toString());
            y.put("fullName", s.getUser().getFullName());
            y.put("shareAmount", Money.str(s.getShareAmount()));
            if (s.getPercentage() != null) {
                y.put("percentage", Money.str(s.getPercentage()));
            }
            shares.add(y);
        }
        x.put("participants", shares);
        x.put("participantShares", shares);
        x.put("shares", shares);
        return x;
    }
}
