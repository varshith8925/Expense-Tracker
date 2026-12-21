package com.settleup.repository;

import com.settleup.entity.Expense;
import com.settleup.enums.ExpenseCategory;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface ExpenseRepository extends JpaRepository<Expense, UUID> {
    List<Expense> findByGroupId(UUID groupId);
    Page<Expense> findByGroupId(UUID groupId, Pageable pageable);
    Page<Expense> findByGroupIdAndCategory(UUID groupId, ExpenseCategory category, Pageable pageable);
    List<Expense> findByPaidById(UUID userId);
    Page<Expense> findByGroupIdIn(Collection<UUID> groupIds, Pageable pageable);
}
