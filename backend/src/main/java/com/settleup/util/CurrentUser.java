package com.settleup.util;
import com.settleup.exception.ApiException;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.UUID;
public final class CurrentUser {
 public static UUID id(){
  var a=SecurityContextHolder.getContext().getAuthentication();
  if(a==null||!a.isAuthenticated()) throw ApiException.unauthorized("Unauthorized");
  try{return UUID.fromString(a.getName());}catch(Exception e){throw ApiException.unauthorized("Unauthorized");}
 }
}
