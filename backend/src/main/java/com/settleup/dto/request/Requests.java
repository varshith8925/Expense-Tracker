package com.settleup.dto.request;

import com.settleup.enums.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class Requests {
    public record RegisterRequest(@NotBlank String fullName,@Email @NotBlank String email,@NotBlank @Size(min=8) String password){}
    public record LoginRequest(@Email @NotBlank String email,@NotBlank String password){}
    public record UpdateProfileRequest(@NotBlank String fullName){}
    public record ChangePasswordRequest(@NotBlank String currentPassword,@NotBlank @Size(min=8) String newPassword){}
    public record CreateGroupRequest(@NotBlank String name,String description,@NotNull GroupCategory category){}
    public record UpdateGroupRequest(@NotBlank String name,String description,@NotNull GroupCategory category){}
    public record AddMemberRequest(@Email @NotBlank String email){}
    public record ParticipantRequest(@NotNull java.util.UUID userId, String amount, String percentage){}
    public record ExpenseRequest(@NotBlank String title,String description,@NotBlank String totalAmount,@NotNull java.util.UUID paidBy,@NotNull SplitType splitType,@NotNull ExpenseCategory category,@NotNull LocalDate expenseDate,@NotEmpty List<ParticipantRequest> participants){}
    public record SettlementRequest(@NotNull java.util.UUID paidBy,@NotNull java.util.UUID receivedBy,@NotBlank String amount,@NotNull SettlementPaymentMethod paymentMethod,@NotNull LocalDate paymentDate,String transactionReference,String notes){}
    public record SetPinRequest(@Pattern(regexp="\\d{4,6}") String pin,@Pattern(regexp="\\d{4,6}") String confirmPin){}
    public record ChangePinRequest(@Pattern(regexp="\\d{4,6}") String currentPin,@Pattern(regexp="\\d{4,6}") String newPin,@Pattern(regexp="\\d{4,6}") String confirmNewPin){}
    public record TransferRequest(@NotNull java.util.UUID receiverId,java.util.UUID groupId,@NotBlank String amount,@NotBlank String transactionPin,@NotBlank String idempotencyKey){}
    public record AdminCreditRequest(@DecimalMin("0.01") BigDecimal amount,@NotBlank String reason){}
}
