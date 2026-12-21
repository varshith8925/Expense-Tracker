package com.settleup.repository;

import com.settleup.entity.WalletTransaction;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, UUID> {
    Optional<WalletTransaction> findByIdempotencyKey(String key);

    @Query("select t from WalletTransaction t left join t.senderWallet sw left join sw.user su where su.id = :userId or t.receiverWallet.user.id = :userId")
    Page<WalletTransaction> findByUserId(@Param("userId") UUID userId, Pageable pageable);

    List<WalletTransaction> findByGroupId(UUID groupId);
}
