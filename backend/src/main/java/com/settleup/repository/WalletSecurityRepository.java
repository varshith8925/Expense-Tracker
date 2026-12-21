package com.settleup.repository;
import com.settleup.entity.WalletSecurity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface WalletSecurityRepository extends JpaRepository<WalletSecurity,UUID>{Optional<WalletSecurity> findByUserId(UUID userId);}
