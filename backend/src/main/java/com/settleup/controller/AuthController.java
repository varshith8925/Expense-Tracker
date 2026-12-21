package com.settleup.controller;
import com.settleup.dto.request.Requests.*;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.AuthService;
import com.settleup.util.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/auth")
public class AuthController {
 private final AuthService service;
 public AuthController(AuthService service){this.service=service;}
 @PostMapping("/register") public ResponseEntity<ApiResponse<Object>> register(@Valid @RequestBody RegisterRequest r){
  return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Registration successful",service.register(r)));
 }
 @PostMapping("/login") public ApiResponse<Object> login(@Valid @RequestBody LoginRequest r){return ApiResponse.ok("Login successful",service.login(r));}
 @GetMapping("/me") public ApiResponse<Object> me(){return ApiResponse.ok(service.me(CurrentUser.id()));}
 @PatchMapping("/me") public ApiResponse<Object> update(@Valid @RequestBody UpdateProfileRequest r){return ApiResponse.ok(service.update(CurrentUser.id(),r));}
 @PatchMapping("/change-password") public ApiResponse<Object> changePassword(@Valid @RequestBody ChangePasswordRequest r){service.changePassword(CurrentUser.id(),r);return ApiResponse.ok("Password changed successfully",null);}
}
