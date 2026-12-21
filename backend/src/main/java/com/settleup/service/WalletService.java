package com.settleup.service;

import com.settleup.dto.request.Requests.*;
import com.settleup.entity.*;
import com.settleup.enums.*;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class WalletService {
    private final WalletRepository wallets;
    private final WalletSecurityRepository security;
    private final WalletTransactionRepository transactions;
    private final UserRepository users;
    private final PasswordEncoder password;
    private final GroupMemberRepository members;
    private final ExpenseRepository expenses;
    private final SettlementRepository settlements;
    private final ExpenseGroupRepository groups;
    private final NotificationService notifications;

    public WalletService(
            WalletRepository wallets,
            WalletSecurityRepository security,
            WalletTransactionRepository transactions,
            UserRepository users,
            PasswordEncoder password,
            GroupMemberRepository members,
            ExpenseRepository expenses,
            SettlementRepository settlements,
            ExpenseGroupRepository groups,
            NotificationService notifications) {
        this.wallets = wallets;
        this.security = security;
        this.transactions = transactions;
        this.users = users;
        this.password = password;
        this.members = members;
        this.expenses = expenses;
        this.settlements = settlements;
        this.groups = groups;
        this.notifications = notifications;
    }

    @Transactional
    public Map<String, Object> me(UUID uid) {
        Wallet w = wallets.findByUserId(uid).orElseGet(() -> createWallet(users.findById(uid).orElseThrow()));
        return wallet(w);
    }

    private Wallet createWallet(User u) {
        Wallet w = new Wallet();
        w.setUser(u);
        w.setBalance(BigDecimal.ZERO.setScale(2));
        w.setStatus(WalletStatus.ACTIVE);
        return wallets.save(w);
    }

    private Map<String, Object> wallet(Wallet w) {
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("walletId", w.getId().toString());
        x.put("userId", w.getUser().getId().toString());
        x.put("balance", Money.str(w.getBalance()));
        x.put("currency", w.getCurrency());
        x.put("status", w.getStatus().name());
        return x;
    }

    @Transactional
    public void setPin(UUID uid, SetPinRequest r) {
        if (!r.pin().equals(r.confirmPin())) {
            throw ApiException.badRequest("PIN and confirmation must match");
        }
        User u = users.findById(uid).orElseThrow();
        if (security.findByUserId(uid).isPresent()) {
            throw ApiException.conflict("Transaction PIN already set");
        }
        WalletSecurity s = new WalletSecurity();
        s.setUser(u);
        s.setPinHash(password.encode(r.pin()));
        s.setFailedAttempts(0);
        security.save(s);
    }

    @Transactional
    public void changePin(UUID uid, ChangePinRequest r) {
        if (!r.newPin().equals(r.confirmNewPin())) {
            throw ApiException.badRequest("New PIN and confirmation must match");
        }
        WalletSecurity s = security.findByUserId(uid)
                .orElseThrow(() -> ApiException.badRequest("Transaction PIN is not set"));
        if (s.getLockedUntil() != null && s.getLockedUntil().isAfter(LocalDateTime.now())) {
            throw ApiException.unprocessable("Wallet PIN is temporarily locked");
        }
        if (!password.matches(r.currentPin(), s.getPinHash())) {
            throw ApiException.badRequest("Current PIN is incorrect");
        }
        s.setPinHash(password.encode(r.newPin()));
        s.setFailedAttempts(0);
        s.setLockedUntil(null);
        security.save(s);
    }

    @Transactional
    public Map<String, Object> transfer(UUID uid, TransferRequest r) {
        Optional<WalletTransaction> existing = transactions.findByIdempotencyKey(r.idempotencyKey());
        if (existing.isPresent()) {
            WalletTransaction t = existing.get();
            if (t.getSenderWallet() == null || !t.getSenderWallet().getUser().getId().equals(uid)) {
                throw ApiException.conflict("Idempotency key has already been used");
            }
            return transferResult(t);
        }
        Wallet sender = wallets.findByUserIdForUpdate(uid)
                .orElseThrow(() -> ApiException.notFound("Wallet not found"));
        Wallet receiver = wallets.findByUserIdForUpdate(r.receiverId())
                .orElseThrow(() -> ApiException.notFound("Receiver wallet not found"));
        if (sender.getUser().getId().equals(receiver.getUser().getId())) {
            throw ApiException.badRequest("Cannot transfer to your own wallet");
        }
        if (sender.getStatus() != WalletStatus.ACTIVE || receiver.getStatus() != WalletStatus.ACTIVE) {
            throw ApiException.unprocessable("Wallet is blocked");
        }
        WalletSecurity s = security.findByUserId(uid)
                .orElseThrow(() -> ApiException.badRequest("Transaction PIN is not set"));
        if (s.getLockedUntil() != null && s.getLockedUntil().isAfter(LocalDateTime.now())) {
            throw ApiException.unprocessable("Wallet PIN is temporarily locked");
        }
        if (!password.matches(r.transactionPin(), s.getPinHash())) {
            int attempts = s.getFailedAttempts() + 1;
            s.setFailedAttempts(attempts);
            if (attempts >= 5) {
                s.setLockedUntil(LocalDateTime.now().plusMinutes(15));
                s.setFailedAttempts(0);
            }
            security.save(s);
            throw ApiException.unprocessable("Invalid transaction PIN");
        }
        s.setFailedAttempts(0);
        s.setLockedUntil(null);
        security.save(s);

        BigDecimal amount = Money.of(r.amount());
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.badRequest("Transfer amount must be positive");
        }
        if (sender.getBalance().compareTo(amount) < 0) {
            throw ApiException.unprocessable("Insufficient wallet balance");
        }
        ExpenseGroup group = null;
        if (r.groupId() != null) {
            group = groups.findById(r.groupId()).orElseThrow(() -> ApiException.notFound("Group not found"));
            if (!members.existsByGroupIdAndUserId(r.groupId(), uid)
                    || !members.existsByGroupIdAndUserId(r.groupId(), r.receiverId())) {
                throw ApiException.forbidden("Both users must belong to the group");
            }
            BigDecimal maxAllowed = BalanceService.maxSettleable(r.groupId(), uid, r.receiverId(), expenses, settlements);
            if (amount.compareTo(maxAllowed) > 0) {
                throw ApiException.unprocessable("Transfer exceeds outstanding debt to receiver");
            }
        }
        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));
        wallets.save(sender);
        wallets.save(receiver);

        WalletTransaction t = new WalletTransaction();
        t.setSenderWallet(sender);
        t.setReceiverWallet(receiver);
        t.setAmount(amount);
        t.setType(WalletTransactionType.TRANSFER);
        t.setStatus(WalletTransactionStatus.SUCCESS);
        t.setIdempotencyKey(r.idempotencyKey());
        t.setGroup(group);
        transactions.save(t);

        if (group != null) {
            Settlement settlement = new Settlement();
            settlement.setGroup(group);
            settlement.setPaidBy(users.findById(uid).orElseThrow());
            settlement.setReceivedBy(users.findById(r.receiverId()).orElseThrow());
            settlement.setAmount(amount);
            settlement.setPaymentMethod(SettlementPaymentMethod.OTHER);
            settlement.setPaymentDate(java.time.LocalDate.now());
            settlement.setTransactionReference(t.getId().toString());
            settlement.setNotes("Wallet transfer");
            settlements.save(settlement);
        }
        notifications.notify(receiver.getUser(), "Wallet transfer received",
                "You received ₹" + Money.str(amount) + " in simulated wallet credits.");
        return transferResult(t);
    }

    private Map<String, Object> transferResult(WalletTransaction t) {
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("transactionId", t.getId().toString());
        x.put("senderId", t.getSenderWallet() == null ? null : t.getSenderWallet().getUser().getId().toString());
        x.put("receiverId", t.getReceiverWallet().getUser().getId().toString());
        x.put("amount", Money.str(t.getAmount()));
        x.put("status", t.getStatus().name());
        x.put("transactionDate", t.getCreatedAt());
        return x;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> transactions(UUID uid, int page, int size, String type, String status) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(100, size));
        List<WalletTransaction> all = transactions
                .findByUserId(uid, PageRequest.of(0, Integer.MAX_VALUE, Sort.by(Sort.Direction.DESC, "createdAt")))
                .getContent();
        List<Map<String, Object>> content = new ArrayList<>();
        for (WalletTransaction t : all) {
            if (type != null && !type.isBlank() && !t.getType().name().equalsIgnoreCase(type)) {
                continue;
            }
            if (status != null && !status.isBlank() && !t.getStatus().name().equalsIgnoreCase(status)) {
                continue;
            }
            content.add(transactionDetail(t, uid));
        }
        int from = Math.min(safePage * safeSize, content.size());
        int to = Math.min(from + safeSize, content.size());
        List<Map<String, Object>> slice = content.subList(from, to);
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("content", slice);
        d.put("page", safePage);
        d.put("size", safeSize);
        d.put("totalElements", content.size());
        d.put("totalPages", content.isEmpty() ? 0 : (content.size() + safeSize - 1) / safeSize);
        return d;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> transaction(UUID uid, UUID tid) {
        WalletTransaction t = transactions.findById(tid)
                .orElseThrow(() -> ApiException.notFound("Transaction not found"));
        boolean sender = t.getSenderWallet() != null && t.getSenderWallet().getUser().getId().equals(uid);
        boolean receiver = t.getReceiverWallet().getUser().getId().equals(uid);
        boolean admin = users.findById(uid).map(u -> u.getRole() == UserRole.ADMIN).orElse(false);
        if (!sender && !receiver && !admin) {
            throw ApiException.forbidden("You cannot view this transaction");
        }
        return transactionDetail(t, uid);
    }

    private Map<String, Object> transactionDetail(WalletTransaction t, UUID uid) {
        boolean debit = t.getSenderWallet() != null && t.getSenderWallet().getUser().getId().equals(uid);
        Wallet cp = debit ? t.getReceiverWallet() : t.getSenderWallet();
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("transactionId", t.getId().toString());
        x.put("type", t.getType().name());
        x.put("direction", debit ? TransactionDirection.DEBIT.name() : TransactionDirection.CREDIT.name());
        x.put("counterpartyId", cp == null ? null : cp.getUser().getId().toString());
        x.put("counterpartyName", cp == null ? "System" : cp.getUser().getFullName());
        x.put("amount", Money.str(t.getAmount()));
        x.put("status", t.getStatus().name());
        x.put("transactionDate", t.getCreatedAt());
        return x;
    }

    @Transactional
    public Map<String, Object> adminCredit(UUID admin, UUID uid, AdminCreditRequest r) {
        User adminUser = users.findById(admin).orElseThrow();
        boolean isBootstrapAdmin = users.findAll().stream()
                .sorted(Comparator.comparing(User::getCreatedAt))
                .findFirst()
                .map(u -> u.getId().equals(admin))
                .orElse(false);
        if (adminUser.getRole() != UserRole.ADMIN && !isBootstrapAdmin) {
            throw ApiException.forbidden("Administrator access required");
        }
        if (adminUser.getRole() != UserRole.ADMIN) {
            adminUser.setRole(UserRole.ADMIN);
            users.save(adminUser);
        }
        User u = users.findById(uid).orElseThrow(() -> ApiException.notFound("User not found"));
        Wallet w = wallets.findByUserIdForUpdate(uid).orElseGet(() -> createWallet(u));
        if (r.amount() == null || r.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw ApiException.badRequest("Credit amount must be positive");
        }
        BigDecimal creditAmount = r.amount().setScale(2, java.math.RoundingMode.HALF_UP);
        w.setBalance(w.getBalance().add(creditAmount));
        wallets.save(w);
        WalletTransaction t = new WalletTransaction();
        t.setReceiverWallet(w);
        t.setAmount(creditAmount);
        t.setType(WalletTransactionType.ADMIN_CREDIT);
        t.setStatus(WalletTransactionStatus.SUCCESS);
        t.setIdempotencyKey("admin:" + uid + ":" + UUID.randomUUID());
        transactions.save(t);
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("userId", uid.toString());
        x.put("creditedAmount", Money.str(creditAmount));
        x.put("currentBalance", Money.str(w.getBalance()));
        return x;
    }
}
