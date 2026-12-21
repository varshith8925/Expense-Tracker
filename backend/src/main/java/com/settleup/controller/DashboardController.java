package com.settleup.controller;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.DashboardService;
import com.settleup.util.CurrentUser;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/dashboard")
public class DashboardController {
 private final DashboardService service; public DashboardController(DashboardService s){service=s;}
 @GetMapping public ApiResponse<Object> dashboard(){return ApiResponse.ok(service.dashboard(CurrentUser.id()));}
}
