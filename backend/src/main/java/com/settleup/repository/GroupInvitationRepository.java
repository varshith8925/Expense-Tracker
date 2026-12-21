package com.settleup.repository;

import com.settleup.entity.GroupInvitation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface GroupInvitationRepository extends JpaRepository<GroupInvitation, UUID> {
    List<GroupInvitation> findByUserIdAndStatus(UUID userId, GroupInvitation.Status status);
    Optional<GroupInvitation> findByIdAndUserId(UUID id, UUID userId);
    Optional<GroupInvitation> findByGroupIdAndUserIdAndStatus(UUID groupId, UUID userId, GroupInvitation.Status status);
    List<GroupInvitation> findByGroupId(UUID groupId);
    List<GroupInvitation> findByGroupIdAndUserId(UUID groupId, UUID userId);
}
