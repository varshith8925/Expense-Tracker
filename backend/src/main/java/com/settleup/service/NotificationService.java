package com.settleup.service;

import com.settleup.entity.GroupInvitation;
import com.settleup.entity.Notification;
import com.settleup.entity.User;
import com.settleup.exception.ApiException;
import com.settleup.repository.GroupInvitationRepository;
import com.settleup.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class NotificationService {
    private final NotificationRepository notifications;
    private final GroupInvitationRepository invitations;

    public NotificationService(NotificationRepository notifications, GroupInvitationRepository invitations) {
        this.notifications = notifications;
        this.invitations = invitations;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> all(UUID uid) {
        return notifications.findByUserIdOrderByCreatedAtDesc(uid).stream().map(this::detail).toList();
    }

    @Transactional
    public void notify(User user, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        notifications.save(notification);
    }

    @Transactional
    public void notifyAction(User user, String title, String message, String actionType, String actionId) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        notification.setActionType(actionType);
        notification.setActionId(actionId);
        notifications.save(notification);
    }

    @Transactional
    public void updateInvitationNotifications(UUID invitationId, String newActionType) {
        List<Notification> related = notifications.findByActionTypeAndActionId("GROUP_INVITATION", invitationId.toString());
        for (Notification n : related) {
            n.setActionType(newActionType);
            n.setRead(true);
        }
        notifications.saveAll(related);
    }

    @Transactional
    public void deleteInvitationNotifications(Collection<UUID> invitationIds) {
        for (UUID invitationId : invitationIds) {
            List<Notification> related = new ArrayList<>();
            related.addAll(notifications.findByActionTypeAndActionId("GROUP_INVITATION", invitationId.toString()));
            related.addAll(notifications.findByActionTypeAndActionId("GROUP_INVITATION_ACCEPTED", invitationId.toString()));
            related.addAll(notifications.findByActionTypeAndActionId("GROUP_INVITATION_DECLINED", invitationId.toString()));
            if (!related.isEmpty()) {
                notifications.deleteAll(related);
            }
        }
    }

    @Transactional
    public void read(UUID uid, UUID nid) {
        Notification n = notifications.findById(nid).orElseThrow(() -> ApiException.notFound("Notification not found"));
        if (!n.getUser().getId().equals(uid)) {
            throw ApiException.forbidden("Cannot access this notification");
        }
        n.setRead(true);
        notifications.save(n);
    }

    @Transactional
    public void readAll(UUID uid) {
        List<Notification> all = notifications.findByUserIdOrderByCreatedAtDesc(uid);
        for (Notification n : all) {
            n.setRead(true);
        }
        notifications.saveAll(all);
    }

    private Map<String, Object> detail(Notification n) {
        Map<String, Object> x = new LinkedHashMap<>();
        x.put("id", n.getId().toString());
        x.put("title", n.getTitle());
        x.put("message", n.getMessage());
        x.put("read", n.isRead());
        x.put("isRead", n.isRead());
        x.put("createdAt", n.getCreatedAt());
        if (n.getActionType() != null) {
            x.put("actionType", n.getActionType());
        }
        if (n.getActionId() != null) {
            x.put("actionId", n.getActionId());
        }
        if ("GROUP_INVITATION".equals(n.getActionType()) && n.getActionId() != null) {
            try {
                UUID inviteId = UUID.fromString(n.getActionId());
                String status = invitations.findById(inviteId)
                        .map(inv -> inv.getStatus().name())
                        .orElse("EXPIRED");
                x.put("actionStatus", status);
            } catch (IllegalArgumentException ignored) {
                x.put("actionStatus", "EXPIRED");
            }
        } else if ("GROUP_INVITATION_ACCEPTED".equals(n.getActionType())) {
            x.put("actionStatus", GroupInvitation.Status.ACCEPTED.name());
        } else if ("GROUP_INVITATION_DECLINED".equals(n.getActionType())) {
            x.put("actionStatus", GroupInvitation.Status.DECLINED.name());
        }
        return x;
    }
}
