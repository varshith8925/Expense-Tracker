package com.settleup.controller;

import com.settleup.dto.request.Requests.*;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.GroupService;
import com.settleup.util.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/groups")
public class GroupController {
    private final GroupService service;

    public GroupController(GroupService s) {
        service = s;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Object>> create(@Valid @RequestBody CreateGroupRequest r) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Group created successfully", service.create(CurrentUser.id(), r)));
    }

    @GetMapping
    public ApiResponse<Object> all() {
        return ApiResponse.ok(service.all(CurrentUser.id()));
    }

    @GetMapping("/{gid}")
    public ApiResponse<Object> get(@PathVariable UUID gid) {
        return ApiResponse.ok(service.get(CurrentUser.id(), gid));
    }

    @PutMapping("/{gid}")
    public ApiResponse<Object> update(@PathVariable UUID gid, @Valid @RequestBody UpdateGroupRequest r) {
        return ApiResponse.ok("Group updated successfully", service.update(CurrentUser.id(), gid, r));
    }

    @DeleteMapping("/{gid}")
    public ResponseEntity<Void> delete(@PathVariable UUID gid) {
        service.delete(CurrentUser.id(), gid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{gid}/members")
    public ApiResponse<Object> members(@PathVariable UUID gid) {
        service.checkMember(CurrentUser.id(), gid);
        return ApiResponse.ok(service.groupMembers(gid));
    }

    @PostMapping("/{gid}/members")
    public ResponseEntity<ApiResponse<Object>> add(@PathVariable UUID gid, @Valid @RequestBody AddMemberRequest r) {
        return ResponseEntity.ok(ApiResponse.ok("Invitation sent successfully", service.addMember(CurrentUser.id(), gid, r)));
    }

    @DeleteMapping("/{gid}/members/{uid}")
    public ResponseEntity<Void> remove(@PathVariable UUID gid, @PathVariable UUID uid) {
        service.removeMember(CurrentUser.id(), gid, uid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/invitations")
    public ApiResponse<Object> invitations() {
        return ApiResponse.ok(service.invitations(CurrentUser.id()));
    }

    @PostMapping("/invitations/{invitationId}/accept")
    public ApiResponse<Object> acceptInvitation(@PathVariable UUID invitationId) {
        return ApiResponse.ok("Group invitation accepted", service.acceptInvitation(CurrentUser.id(), invitationId));
    }

    @PostMapping("/invitations/{invitationId}/decline")
    public ApiResponse<Object> declineInvitation(@PathVariable UUID invitationId) {
        service.declineInvitation(CurrentUser.id(), invitationId);
        return ApiResponse.ok("Group invitation declined", null);
    }
}
