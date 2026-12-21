package com.settleup.service;

import com.settleup.dto.request.Requests.*;
import com.settleup.entity.*;
import com.settleup.enums.GroupRole;
import com.settleup.exception.ApiException;
import com.settleup.repository.*;
import com.settleup.util.Money;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
public class GroupService {
    private final ExpenseGroupRepository groups;
    private final GroupMemberRepository members;
    private final UserRepository users;
    private final ExpenseRepository expenses;
    private final SettlementRepository settlements;
    private final NotificationService notifications;
    private final GroupInvitationRepository invitations;
    private final WalletTransactionRepository walletTransactions;

    public GroupService(
            ExpenseGroupRepository groups,
            GroupMemberRepository members,
            UserRepository users,
            ExpenseRepository expenses,
            SettlementRepository settlements,
            NotificationService notifications,
            GroupInvitationRepository invitations,
            WalletTransactionRepository walletTransactions) {
        this.groups = groups;
        this.members = members;
        this.users = users;
        this.expenses = expenses;
        this.settlements = settlements;
        this.notifications = notifications;
        this.invitations = invitations;
        this.walletTransactions = walletTransactions;
    }

    @Transactional
    public Map<String, Object> create(UUID uid, CreateGroupRequest r) {
        User u = users.findById(uid).orElseThrow(() -> ApiException.unauthorized("Unauthorized"));
        ExpenseGroup g = new ExpenseGroup();
        g.setName(r.name().trim());
        g.setDescription(r.description() == null ? null : r.description().trim());
        g.setCategory(r.category());
        g.setCreatedBy(u);
        groups.save(g);
        GroupMember m = new GroupMember();
        m.setGroup(g);
        m.setUser(u);
        m.setRole(GroupRole.ADMIN);
        members.save(m);
        return detail(g);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> all(UUID uid) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (GroupMember m : members.findByUserId(uid)) {
            ExpenseGroup g = m.getGroup();
            List<Expense> groupExpenses = expenses.findByGroupId(g.getId());
            List<Settlement> groupSettlements = settlements.findByGroupId(g.getId());
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", g.getId().toString());
            map.put("name", g.getName());
            map.put("category", g.getCategory().name());
            map.put("memberCount", members.findByGroupId(g.getId()).size());
            BigDecimal total = groupExpenses.stream()
                    .map(Expense::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            map.put("totalExpenses", Money.str(total));
            map.put("myBalance", Money.str(BalanceService.groupNet(uid, groupExpenses, groupSettlements)));
            out.add(map);
        }
        return out;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(UUID uid, UUID gid) {
        ExpenseGroup g = checkMember(uid, gid);
        return detail(g);
    }

    private Map<String, Object> detail(ExpenseGroup g) {
        List<Expense> groupExpenses = expenses.findByGroupId(g.getId());
        List<Settlement> groupSettlements = settlements.findByGroupId(g.getId());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", g.getId().toString());
        m.put("name", g.getName());
        m.put("description", g.getDescription() == null ? "" : g.getDescription());
        m.put("category", g.getCategory().name());
        m.put("createdBy", g.getCreatedBy().getId().toString());
        m.put("members", buildMembers(g.getId(), groupExpenses, groupSettlements));
        BigDecimal total = groupExpenses.stream()
                .map(Expense::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        m.put("totalExpenses", Money.str(total));
        m.put("createdAt", g.getCreatedAt());
        return m;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> groupMembers(UUID gid) {
        List<Expense> groupExpenses = expenses.findByGroupId(gid);
        List<Settlement> groupSettlements = settlements.findByGroupId(gid);
        return buildMembers(gid, groupExpenses, groupSettlements);
    }

    private List<Map<String, Object>> buildMembers(UUID gid, List<Expense> groupExpenses, List<Settlement> groupSettlements) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (GroupMember m : members.findByGroupId(gid)) {
            Map<String, Object> x = new LinkedHashMap<>();
            x.put("userId", m.getUser().getId().toString());
            x.put("fullName", m.getUser().getFullName());
            x.put("email", m.getUser().getEmail());
            x.put("role", m.getRole().name());
            BigDecimal net = BalanceService.groupNet(m.getUser().getId(), groupExpenses, groupSettlements);
            x.put("netBalance", Money.str(net));
            x.put("balanceStatus", net.compareTo(BigDecimal.ZERO) < 0 ? "OWES"
                    : net.compareTo(BigDecimal.ZERO) > 0 ? "GETS_BACK" : "SETTLED");
            out.add(x);
        }
        return out;
    }

    @Transactional
    public Map<String, Object> addMember(UUID uid, UUID gid, AddMemberRequest r) {
        checkAdmin(uid, gid);
        ExpenseGroup g = groups.findById(gid).orElseThrow(() -> ApiException.notFound("Group not found"));
        User u = users.findByEmailIgnoreCase(r.email().trim())
                .orElseThrow(() -> ApiException.notFound("No registered user found with that email"));
        if (members.existsByGroupIdAndUserId(gid, u.getId())) {
            throw ApiException.conflict("User is already a member of this group");
        }
        if (invitations.findByGroupIdAndUserIdAndStatus(gid, u.getId(), GroupInvitation.Status.PENDING).isPresent()) {
            throw ApiException.conflict("An invitation is already pending for this user");
        }
        GroupInvitation invite = new GroupInvitation();
        invite.setGroup(g);
        invite.setUser(u);
        invite.setInvitedBy(users.findById(uid).orElseThrow());
        invite.setStatus(GroupInvitation.Status.PENDING);
        invitations.save(invite);
        notifications.notifyAction(
                u,
                "Group invitation",
                "You have been invited to join " + g.getName() + ".",
                "GROUP_INVITATION",
                invite.getId().toString());
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("invitationId", invite.getId().toString());
        x.put("status", "PENDING");
        x.put("userId", u.getId().toString());
        x.put("fullName", u.getFullName());
        x.put("email", u.getEmail());
        return x;
    }

    @Transactional
    public Map<String, Object> update(UUID uid, UUID gid, UpdateGroupRequest r) {
        checkAdmin(uid, gid);
        ExpenseGroup g = checkMember(uid, gid);
        g.setName(r.name().trim());
        g.setDescription(r.description() == null ? null : r.description().trim());
        g.setCategory(r.category());
        return detail(groups.save(g));
    }

    @Transactional
    public void removeMember(UUID uid, UUID gid, UUID target) {
        checkAdmin(uid, gid);
        List<GroupMember> groupMembers = members.findByGroupId(gid);
        if (uid.equals(target) && groupMembers.size() == 1) {
            throw ApiException.unprocessable("Cannot remove the last member of the group");
        }
        GroupMember m = members.findByGroupIdAndUserId(gid, target)
                .orElseThrow(() -> ApiException.notFound("Member not found"));
        BigDecimal net = BalanceService.groupNet(gid, target, expenses, settlements);
        if (net.compareTo(BigDecimal.ZERO) != 0) {
            throw ApiException.unprocessable("Cannot remove member with an unsettled balance of " + Money.str(net));
        }
        members.delete(m);
    }

    @Transactional
    public void delete(UUID uid, UUID gid) {
        checkAdmin(uid, gid);
        List<Expense> groupExpenses = expenses.findByGroupId(gid);
        List<Settlement> groupSettlements = settlements.findByGroupId(gid);
        List<GroupMember> groupMembers = members.findByGroupId(gid);

        // Block deletion only if any member still has an unsettled (non-zero) balance
        for (GroupMember m : groupMembers) {
            BigDecimal net = BalanceService.groupNet(m.getUser().getId(), groupExpenses, groupSettlements);
            if (net.compareTo(BigDecimal.ZERO) != 0) {
                throw ApiException.unprocessable(
                        "Cannot delete group while members have unsettled balances. Settle all balances first.");
            }
        }

        // Preserve wallet transaction history while unlinking the deleted group
        List<WalletTransaction> linkedTransactions = walletTransactions.findByGroupId(gid);
        for (WalletTransaction t : linkedTransactions) {
            t.setGroup(null);
        }
        if (!linkedTransactions.isEmpty()) {
            walletTransactions.saveAll(linkedTransactions);
        }

        if (!groupSettlements.isEmpty()) {
            settlements.deleteAll(groupSettlements);
        }
        if (!groupExpenses.isEmpty()) {
            expenses.deleteAll(groupExpenses);
        }

        List<GroupInvitation> groupInvitations = invitations.findByGroupId(gid);
        if (!groupInvitations.isEmpty()) {
            notifications.deleteInvitationNotifications(
                    groupInvitations.stream().map(GroupInvitation::getId).toList());
            invitations.deleteAll(groupInvitations);
        }

        if (!groupMembers.isEmpty()) {
            members.deleteAll(groupMembers);
        }
        groups.deleteById(gid);
    }

    public ExpenseGroup checkMember(UUID uid, UUID gid) {
        ExpenseGroup g = groups.findById(gid).orElseThrow(() -> ApiException.notFound("Group not found"));
        if (!members.existsByGroupIdAndUserId(gid, uid)) {
            throw ApiException.forbidden("You are not a member of this group");
        }
        return g;
    }

    public void checkAdmin(UUID uid, UUID gid) {
        ExpenseGroup g = checkMember(uid, gid);
        GroupMember m = members.findByGroupIdAndUserId(gid, uid).orElseThrow();
        if (m.getRole() != GroupRole.ADMIN && !g.getCreatedBy().getId().equals(uid)) {
            throw ApiException.forbidden("Only group admins can perform this action");
        }
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> invitations(UUID uid) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (GroupInvitation invite : invitations.findByUserIdAndStatus(uid, GroupInvitation.Status.PENDING)) {
            Map<String, Object> x = new LinkedHashMap<>();
            x.put("id", invite.getId().toString());
            x.put("groupId", invite.getGroup().getId().toString());
            x.put("groupName", invite.getGroup().getName());
            x.put("invitedBy", invite.getInvitedBy().getFullName());
            x.put("status", "PENDING");
            result.add(x);
        }
        return result;
    }

    @Transactional
    public Map<String, Object> acceptInvitation(UUID uid, UUID invitationId) {
        GroupInvitation invite = invitations.findByIdAndUserId(invitationId, uid)
                .orElseThrow(() -> ApiException.notFound("Invitation not found"));
        if (invite.getStatus() != GroupInvitation.Status.PENDING) {
            throw ApiException.conflict("Invitation is no longer pending");
        }
        UUID groupId = invite.getGroup().getId();
        if (!members.existsByGroupIdAndUserId(groupId, uid)) {
            GroupMember member = new GroupMember();
            member.setGroup(invite.getGroup());
            member.setUser(invite.getUser());
            member.setRole(GroupRole.MEMBER);
            members.save(member);
        }
        // Clean up any older ACCEPTED row for the same (group, user) to avoid legacy unique constraint conflicts
        invitations.findByGroupIdAndUserIdAndStatus(groupId, uid, GroupInvitation.Status.ACCEPTED)
                .filter(prev -> !prev.getId().equals(invite.getId()))
                .ifPresent(prev -> {
                    notifications.deleteInvitationNotifications(List.of(prev.getId()));
                    invitations.delete(prev);
                    invitations.flush();
                });

        invite.setStatus(GroupInvitation.Status.ACCEPTED);
        invitations.save(invite);
        notifications.updateInvitationNotifications(invite.getId(), "GROUP_INVITATION_ACCEPTED");
        notifications.notify(
                invite.getInvitedBy(),
                "Group invitation accepted",
                invite.getUser().getFullName() + " accepted your invitation to " + invite.getGroup().getName() + ".");

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("groupId", groupId.toString());
        data.put("groupName", invite.getGroup().getName());
        return data;
    }

    @Transactional
    public void declineInvitation(UUID uid, UUID invitationId) {
        GroupInvitation invite = invitations.findByIdAndUserId(invitationId, uid)
                .orElseThrow(() -> ApiException.notFound("Invitation not found"));
        if (invite.getStatus() != GroupInvitation.Status.PENDING) {
            throw ApiException.conflict("Invitation is no longer pending");
        }
        UUID groupId = invite.getGroup().getId();
        // Clean up any older DECLINED row for the same (group, user) to avoid legacy unique constraint conflicts
        invitations.findByGroupIdAndUserIdAndStatus(groupId, uid, GroupInvitation.Status.DECLINED)
                .filter(prev -> !prev.getId().equals(invite.getId()))
                .ifPresent(prev -> {
                    notifications.deleteInvitationNotifications(List.of(prev.getId()));
                    invitations.delete(prev);
                    invitations.flush();
                });

        invite.setStatus(GroupInvitation.Status.DECLINED);
        invitations.save(invite);
        notifications.updateInvitationNotifications(invite.getId(), "GROUP_INVITATION_DECLINED");
    }
}
