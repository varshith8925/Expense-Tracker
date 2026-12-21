package com.settleup.controller;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.NotificationService;
import com.settleup.util.CurrentUser;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController @RequestMapping("/api/v1/notifications")
public class NotificationController {
 private final NotificationService service; public NotificationController(NotificationService s){service=s;}
 @GetMapping public ApiResponse<Object> all(){return ApiResponse.ok(service.all(CurrentUser.id()));}
 @PatchMapping("/{nid}/read") public ApiResponse<Object> read(@PathVariable UUID nid){service.read(CurrentUser.id(),nid);return ApiResponse.ok("Notification marked as read",null);}
 @PatchMapping("/read-all") public ApiResponse<Object> readAll(){service.readAll(CurrentUser.id());return ApiResponse.ok("Notifications marked as read",null);}
}
