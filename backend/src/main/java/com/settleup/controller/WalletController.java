package com.settleup.controller;
import com.settleup.dto.request.Requests.*;
import com.settleup.dto.response.ApiResponse;
import com.settleup.service.WalletService;
import com.settleup.util.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController @RequestMapping("/api/v1")
public class WalletController {
 private final WalletService service; public WalletController(WalletService s){service=s;}
 @GetMapping("/wallets/me") public ApiResponse<Object> me(){return ApiResponse.ok(service.me(CurrentUser.id()));}
 @PostMapping("/wallets/pin/set") public ApiResponse<Object> setPin(@Valid @RequestBody SetPinRequest r){service.setPin(CurrentUser.id(),r);return ApiResponse.ok("Transaction PIN created successfully",null);}
 @PatchMapping("/wallets/pin") public ApiResponse<Object> changePin(@Valid @RequestBody ChangePinRequest r){service.changePin(CurrentUser.id(),r);return ApiResponse.ok("Transaction PIN changed successfully",null);}
 @PostMapping("/wallets/transfer") public ApiResponse<Object> transfer(@Valid @RequestBody TransferRequest r){return ApiResponse.ok("Money transferred successfully",service.transfer(CurrentUser.id(),r));}
 @GetMapping("/wallets/transactions") public ApiResponse<Object> transactions(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="10") int size,@RequestParam(required=false) String type,@RequestParam(required=false) String status){return ApiResponse.ok(service.transactions(CurrentUser.id(),page,size,type,status));}
 @GetMapping("/wallets/transactions/{tid}") public ApiResponse<Object> transaction(@PathVariable UUID tid){return ApiResponse.ok(service.transaction(CurrentUser.id(),tid));}
 @PostMapping("/admin/wallets/{uid}/credits") public ApiResponse<Object> credit(@PathVariable UUID uid,@Valid @RequestBody AdminCreditRequest r){return ApiResponse.ok("Demo credits added successfully",service.adminCredit(CurrentUser.id(),uid,r));}
}
