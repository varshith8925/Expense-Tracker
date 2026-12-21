package com.settleup.repository;
import com.settleup.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface GroupMemberRepository extends JpaRepository<GroupMember,UUID>{
 Optional<GroupMember> findByGroupIdAndUserId(UUID groupId,UUID userId);
 List<GroupMember> findByGroupId(UUID groupId);
 List<GroupMember> findByUserId(UUID userId);
 boolean existsByGroupIdAndUserId(UUID groupId,UUID userId);
}
