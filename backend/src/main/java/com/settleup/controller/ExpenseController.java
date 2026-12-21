package com.settleup.controller;
import com.settleup.dto.request.Requests.ExpenseRequest;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.ExpenseService;
import com.settleup.util.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
public class ExpenseController {
 private final ExpenseService service; public ExpenseController(ExpenseService s){service=s;}
 @PostMapping("/api/v1/groups/{gid}/expenses") public ResponseEntity<ApiResponse<Object>> create(@PathVariable UUID gid,@Valid @RequestBody ExpenseRequest r){return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Expense created successfully",service.create(CurrentUser.id(),gid,r)));}
 @GetMapping("/api/v1/groups/{gid}/expenses") public ApiResponse<Object> page(@PathVariable UUID gid,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="10") int size,@RequestParam(defaultValue="expenseDate") String sortBy,@RequestParam(defaultValue="DESC") String direction,@RequestParam(required=false) String category){return ApiResponse.ok(service.page(CurrentUser.id(),gid,page,size,sortBy,direction,category));}
 @GetMapping("/api/v1/expenses/{eid}") public ApiResponse<Object> get(@PathVariable UUID eid){return ApiResponse.ok(service.detail(CurrentUser.id(),eid));}
 @PutMapping("/api/v1/expenses/{eid}") public ApiResponse<Object> update(@PathVariable UUID eid,@Valid @RequestBody ExpenseRequest r){return ApiResponse.ok("Expense updated successfully",service.update(CurrentUser.id(),eid,r));}
 @DeleteMapping("/api/v1/expenses/{eid}") public ResponseEntity<Void> delete(@PathVariable UUID eid){service.delete(CurrentUser.id(),eid);return ResponseEntity.noContent().build();}
}
