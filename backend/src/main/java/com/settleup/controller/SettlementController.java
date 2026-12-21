package com.settleup.controller;

import com.settleup.dto.request.Requests.SettlementRequest;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.SettlementService;
import com.settleup.util.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
public class SettlementController {
    private final SettlementService service;

    public SettlementController(SettlementService s) {
        service = s;
    }

    @PostMapping("/api/v1/groups/{gid}/settlements")
    public ResponseEntity<ApiResponse<Object>> create(@PathVariable UUID gid, @Valid @RequestBody SettlementRequest r) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Settlement recorded successfully", service.create(CurrentUser.id(), gid, r)));
    }

    @GetMapping("/api/v1/groups/{gid}/settlements")
    public ApiResponse<Object> group(@PathVariable UUID gid) {
        return ApiResponse.ok(service.group(CurrentUser.id(), gid));
    }

    @GetMapping("/api/v1/settlements/{sid}")
    public ApiResponse<Object> get(@PathVariable UUID sid) {
        return ApiResponse.ok(service.get(CurrentUser.id(), sid));
    }

    @DeleteMapping("/api/v1/settlements/{sid}")
    public ResponseEntity<Void> delete(@PathVariable UUID sid) {
        service.delete(CurrentUser.id(), sid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/v1/settlements/my")
    public ApiResponse<Object> my(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.ok(service.my(CurrentUser.id(), page, size));
    }
}
