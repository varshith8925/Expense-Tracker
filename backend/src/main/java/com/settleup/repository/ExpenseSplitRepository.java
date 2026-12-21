package com.settleup.repository;
import com.settleup.entity.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit,UUID>{List<ExpenseSplit> findByExpenseId(UUID expenseId);}
