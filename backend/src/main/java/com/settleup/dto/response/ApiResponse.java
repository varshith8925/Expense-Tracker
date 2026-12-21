package com.settleup.dto.response;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiResponse<T>(
    boolean success,
    String message,
    T data,
    List<FieldError> errors,
    LocalDateTime timestamp
) {
    public static <T> ApiResponse<T> ok(T data){return new ApiResponse<>(true,null,data,null,null);}
    public static <T> ApiResponse<T> ok(String message,T data){return new ApiResponse<>(true,message,data,null,null);}
    public static <T> ApiResponse<T> error(String message,List<FieldError> errors){return new ApiResponse<>(false,message,null,errors,LocalDateTime.now());}
    public record FieldError(String field,String message){}
}
