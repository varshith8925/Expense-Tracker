package com.settleup.service;

import com.settleup.dto.request.Requests.SettlementRequest;
import com.settleup.entity.*;
import com.settleup.enums.GroupRole;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class SettlementService {
    private final SettlementRepository settlements;
    private final GroupMemberRepository members;
    private final UserRepository users;
    private final ExpenseGroupRepository groups;
    private final ExpenseRepository expenses;
    private final NotificationService notifications;

    public SettlementService(
            SettlementRepository settlements,
            GroupMemberRepository members,
            UserRepository users,
            ExpenseGroupRepository groups,
            ExpenseRepository expenses,
            NotificationService notifications) {
        this.settlements = settlements;
        this.members = members;
        this.users = users;
        this.groups = groups;
        this.expenses = expenses;
        this.notifications = notifications;
    }

    @Transactional
    public Map<String, Object> create(UUID uid, UUID gid, SettlementRequest r) {
        if (!members.existsByGroupIdAndUserId(gid, uid)) {
            throw ApiException.forbidden("You are not a member of this group");
        }
        if (!uid.equals(r.paidBy())) {
            throw ApiException.forbidden("You can only record settlements paid by yourself");
        }
        if (!members.existsByGroupIdAndUserId(gid, r.paidBy()) || !members.existsByGroupIdAndUserId(gid, r.receivedBy())) {
            throw ApiException.badRequest("Both users must belong to the group");
        }
        if (r.paidBy().equals(r.receivedBy())) {
            throw ApiException.badRequest("Payer and receiver must be different");
        }
        BigDecimal amount = Money.of(r.amount());
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.badRequest("Settlement amount must be positive");
        }
        BigDecimal maxAllowed = BalanceService.maxSettleable(gid, r.paidBy(), r.receivedBy(), expenses, settlements);
        if (maxAllowed.compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.unprocessable("No outstanding debt found to settle with this member");
        }
        if (amount.compareTo(maxAllowed) > 0) {
            throw ApiException.unprocessable("Settlement amount cannot exceed outstanding debt of " + Money.str(maxAllowed));
        }

        Settlement s = new Settlement();
        s.setGroup(groups.findById(gid).orElseThrow(() -> ApiException.notFound("Group not found")));
        s.setPaidBy(users.findById(r.paidBy()).orElseThrow(() -> ApiException.notFound("Payer not found")));
        s.setReceivedBy(users.findById(r.receivedBy()).orElseThrow(() -> ApiException.notFound("Receiver not found")));
        s.setAmount(amount);
        s.setPaymentMethod(r.paymentMethod());
        s.setPaymentDate(r.paymentDate());
        s.setTransactionReference(r.transactionReference());
        s.setNotes(r.notes());
        settlements.save(s);
        notifications.notify(s.getPaidBy(), "Settlement recorded", "You recorded a repayment of ₹" + Money.str(amount) + " to " + s.getReceivedBy().getFullName() + ".");
        notifications.notify(s.getReceivedBy(), "Settlement received", s.getPaidBy().getFullName() + " recorded a repayment of ₹" + Money.str(amount) + ".");
        return detail(s);
    }

    @Transactional
    public void delete(UUID uid, UUID sid) {
        Settlement s = settlements.findById(sid).orElseThrow(() -> ApiException.notFound("Settlement not found"));
        UUID gid = s.getGroup().getId();
        GroupMember membership = members.findByGroupIdAndUserId(gid, uid)
                .orElseThrow(() -> ApiException.forbidden("You are not a member of this group"));
        boolean isPayer = s.getPaidBy().getId().equals(uid);
        boolean isAdmin = membership.getRole() == GroupRole.ADMIN || s.getGroup().getCreatedBy().getId().equals(uid);
        if (!isPayer && !isAdmin) {
            throw ApiException.forbidden("Only the payer or group admin can delete this settlement");
        }
        if ("Wallet transfer".equals(s.getNotes())) {
            throw ApiException.unprocessable("Wallet transfer settlements cannot be deleted");
        }
        settlements.delete(s);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> group(UUID uid, UUID gid) {
        if (!members.existsByGroupIdAndUserId(gid, uid)) {
            throw ApiException.forbidden("You are not a member of this group");
        }
        return settlements.findByGroupId(gid).stream().map(this::detail).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(UUID uid, UUID sid) {
        Settlement s = settlements.findById(sid).orElseThrow(() -> ApiException.notFound("Settlement not found"));
        if (!members.existsByGroupIdAndUserId(s.getGroup().getId(), uid)) {
            throw ApiException.forbidden("You are not a member of this group");
        }
        return detail(s);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> my(UUID uid, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(100, size));
        Pageable p = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Settlement> x = settlements.findByPaidByIdOrReceivedById(uid, uid, p);
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("content", x.getContent().stream().map(this::detail).toList());
        d.put("page", x.getNumber());
        d.put("size", x.getSize());
        d.put("totalElements", x.getTotalElements());
        d.put("totalPages", x.getTotalPages());
        return d;
    }

    private Map<String, Object> detail(Settlement s) {
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("id", s.getId().toString());
        x.put("groupId", s.getGroup().getId().toString());
        x.put("paidBy", s.getPaidBy().getId().toString());
        x.put("paidByName", s.getPaidBy().getFullName());
        x.put("receivedBy", s.getReceivedBy().getId().toString());
        x.put("receivedByName", s.getReceivedBy().getFullName());
        x.put("amount", Money.str(s.getAmount()));
        x.put("paymentMethod", s.getPaymentMethod().name());
        x.put("paymentDate", s.getPaymentDate());
        x.put("status", "COMPLETED");
        if (s.getTransactionReference() != null) {
            x.put("transactionReference", s.getTransactionReference());
        }
        if (s.getNotes() != null) {
            x.put("notes", s.getNotes());
        }
        return x;
    }
}
