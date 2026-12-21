package com.settleup.repository;
import com.settleup.entity.Wallet;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
import jakarta.persistence.LockModeType;
public interface WalletRepository extends JpaRepository<Wallet,UUID>{
 Optional<Wallet> findByUserId(UUID userId);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select w from Wallet w where w.user.id=:userId")
 Optional<Wallet> findByUserIdForUpdate(@Param("userId") UUID userId);
}
