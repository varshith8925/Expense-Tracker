package com.settleup.repository;
import com.settleup.entity.Settlement;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface SettlementRepository extends JpaRepository<Settlement,UUID>{
 List<Settlement> findByGroupId(UUID groupId);
 Page<Settlement> findByPaidByIdOrReceivedById(UUID paidBy,UUID receivedBy,Pageable pageable);
 List<Settlement> findByPaidByIdOrReceivedById(UUID paidBy,UUID receivedBy);
}
