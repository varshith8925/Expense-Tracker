package com.settleup.repository;
import com.settleup.entity.ExpenseGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
public interface ExpenseGroupRepository extends JpaRepository<ExpenseGroup,UUID>{}
