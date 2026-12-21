package com.settleup.controller;
import com.settleup.dto.response.ApiResponse;
import com.settleup.exception.ApiException;
import com.settleup.repository.GroupMemberRepository;
import com.settleup.service.*;
import com.settleup.util.CurrentUser;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
public class BalanceController {
 private final BalanceService balance; private final DebtSimplificationService debts; private final GroupMemberRepository members;
 public BalanceController(BalanceService balance,DebtSimplificationService debts,GroupMemberRepository members){this.balance=balance;this.debts=debts;this.members=members;}
 @GetMapping("/api/v1/groups/{gid}/balances") public ApiResponse<Object> balances(@PathVariable UUID gid){if(!members.existsByGroupIdAndUserId(gid,CurrentUser.id()))throw ApiException.forbidden("You are not a member of this group");return ApiResponse.ok(balance.group(gid,CurrentUser.id()));}
 @GetMapping("/api/v1/groups/{gid}/simplified-debts") public ApiResponse<Object> debts(@PathVariable UUID gid){return ApiResponse.ok(debts.simplify(CurrentUser.id(),gid));}
}
